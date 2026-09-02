import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const TEMPLATE_URI = "ui://paper-review/decision.html";
const widgetPath = fileURLToPath(new URL("./widget.html", import.meta.url));
const decisions = new Map();

const diffPartSchema = z.object({
  kind: z.enum(["keep", "add", "remove"]),
  text: z.string().min(1),
});

const optionSchema = z.object({
  key: z.enum(["A", "B", "C"]),
  label: z.string().min(1),
  level: z.string().optional(),
  diff: z.array(diffPartSchema).min(1),
  changeNote: z.string().optional(),
  comment: z.string().optional(),
  alert: z.string().optional(),
});

const decisionInputSchema = {
  language: z.enum(["zh", "en"]),
  sentenceId: z.string().min(1),
  totalSentences: z.number().int().positive(),
  section: z.string().optional(),
  context: z.object({
    previous: z.string().optional(),
    current: z.string().min(1),
    next: z.string().optional(),
  }),
  editorialComment: z.string().optional(),
  options: z.array(optionSchema).min(1).max(3),
  keepOriginal: z.object({
    text: z.string().min(1),
  }),
  recommendation: z
    .object({
      option: z.enum(["A", "B", "C", "K"]),
      reasons: z.array(z.string().min(1)).max(3).optional(),
      alternatives: z
        .array(
          z.object({
            option: z.enum(["A", "B", "C", "K"]),
            note: z.string().min(1),
          })
        )
        .max(3)
        .optional(),
    })
    .optional(),
};

function newDecisionId() {
  return "paper-review-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
}

function publicSnapshot(decision) {
  return {
    decisionId: decision.id,
    state: decision.selection ? "selected" : "awaiting-choice",
    selection: decision.selection ?? null,
    payload: decision.payload,
  };
}

const server = new McpServer(
  {
    name: "paper-review-ui",
    version: "0.1.0",
  },
  {
    capabilities: {
      tools: {},
      resources: {},
    },
  }
);

server.registerResource("paper-review-decision", TEMPLATE_URI, {}, async () => ({
  contents: [
    {
      uri: TEMPLATE_URI,
      mimeType: "text/html;profile=mcp-app",
      text: await readFile(widgetPath, "utf8"),
      _meta: {
        ui: {
          prefersBorder: false,
          csp: {
            connectDomains: [],
            resourceDomains: [],
          },
        },
        "openai/widgetDescription":
          "An interactive paper-revision decision popup. It displays contextual text, tracked changes, and choice controls without repeating the candidates in chat.",
      },
    },
  ],
}));

server.registerTool(
  "paper_review_render_decision",
  {
    title: "Show revision choices",
    description:
      "Render an interactive, author-facing popup for one prepared sentence-revision decision. Use after preparing context, candidates, tracked-change spans, and only useful notes. The popup returns the author's choice.",
    inputSchema: decisionInputSchema,
    outputSchema: {
      decisionId: z.string(),
      state: z.enum(["awaiting-choice", "selected"]),
      selection: z
        .object({
          kind: z.enum(["choice", "more-thoughts"]),
          choice: z.enum(["A", "B", "C", "K", "MORE"]),
          thoughts: z.string().optional(),
        })
        .nullable(),
      payload: z.object(decisionInputSchema),
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      openWorldHint: false,
      idempotentHint: false,
    },
    _meta: {
      ui: {
        resourceUri: TEMPLATE_URI,
        visibility: ["model", "app"],
      },
      "openai/outputTemplate": TEMPLATE_URI,
      "openai/toolInvocation/invoking": "Preparing revision choices…",
      "openai/toolInvocation/invoked": "Revision choices ready.",
    },
  },
  async (args) => {
    const payload = z.object(decisionInputSchema).parse(args);
    const decision = {
      id: newDecisionId(),
      payload,
      selection: null,
    };
    decisions.set(decision.id, decision);
    return {
      structuredContent: publicSnapshot(decision),
      content: [
        {
          type: "text",
          text:
            payload.language === "zh"
              ? "修订选项已准备好，等待作者在弹窗中选择。"
              : "Revision choices are ready for the author in the popup.",
        },
      ],
    };
  }
);

server.registerTool(
  "paper_review_record_choice",
  {
    title: "Record revision choice",
    description:
      "Record the author's selection from a paper-review popup. This never edits a manuscript; the revision skill applies the confirmed choice afterward.",
    inputSchema: {
      decisionId: z.string().min(1),
      choice: z.enum(["A", "B", "C", "K", "MORE"]),
      thoughts: z.string().trim().min(1).optional(),
    },
    outputSchema: {
      decisionId: z.string(),
      state: z.literal("selected"),
      selection: z.object({
        kind: z.enum(["choice", "more-thoughts"]),
        choice: z.enum(["A", "B", "C", "K", "MORE"]),
        thoughts: z.string().optional(),
      }),
      payload: z.object(decisionInputSchema),
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      openWorldHint: false,
      idempotentHint: true,
    },
    _meta: {
      ui: {
        visibility: ["model", "app"],
      },
      "openai/toolInvocation/invoking": "Recording your choice…",
      "openai/toolInvocation/invoked": "Choice recorded.",
    },
  },
  async ({ decisionId, choice, thoughts }) => {
    const decision = decisions.get(decisionId);
    if (!decision) {
      return {
        isError: true,
        content: [
          {
            type: "text",
            text: "This revision popup has expired. Render the decision again.",
          },
        ],
      };
    }

    const validChoices = new Set(decision.payload.options.map((option) => option.key));
    if (choice !== "K" && choice !== "MORE" && !validChoices.has(choice)) {
      return {
        isError: true,
        content: [{ type: "text", text: "That option is not available for this decision." }],
      };
    }
    if (choice === "MORE" && !thoughts) {
      return {
        isError: true,
        content: [{ type: "text", text: "More Thoughts needs written guidance before confirmation." }],
      };
    }

    decision.selection =
      choice === "MORE"
        ? { kind: "more-thoughts", choice, thoughts }
        : { kind: "choice", choice };

    return {
      structuredContent: publicSnapshot(decision),
      content: [
        {
          type: "text",
          text:
            decision.payload.language === "zh"
              ? "作者的修订选择已记录。"
              : "The author's revision choice has been recorded.",
        },
      ],
    };
  }
);

await server.connect(new StdioServerTransport());

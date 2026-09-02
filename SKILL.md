---
name: "hardworking-paper-writer"
description: "Revise an academic paper sentence by sentence with the author, stripping AI writing tells (stop-slop) while preserving the author's own voice. Use whenever the user wants to polish, tighten, edit, proofread, or de-slop a paper, manuscript, draft, abstract, or thesis chapter — especially when they want careful interactive sentence-level revision rather than a one-shot rewrite, e.g. 'help me revise my paper', 'clean up my draft', 'make my writing sound less AI', or when they hand over a .tex/.md/.txt paper to improve."
---

# Hardworking Paper Writer (Codex edition)

Revise a paper one sentence at a time, with the author in the driver's seat.

The job has two halves that pull against each other. Stop-slop removes the patterns that make prose read as machine-written. But applied bluntly, those same rules sand every writer down to the same flat surface — and a paper's voice is part of what makes it worth reading. So the real task is narrower: cut the slop, keep the human. That is why this skill is slow and interactive instead of a one-shot rewrite. You are not imposing a house style; you are helping *this* author say what *they* mean, more sharply, in their own register.

Three commitments follow from that:

- **The author decides every sentence.** You propose; they dispose. Never edit prose without an explicit choice from them.
- **You get better as you go.** Every choice the author makes — and every option they reject — tells you something about their taste. Fold it back in so your later suggestions need less correction than your early ones. That is the "hardworking" part.
- **Speak the author's language.** Run the conversation — explanations, options, change notes — in whatever language the author is chatting in; rewrite the paper in the language it is written in.

## Presentation and choice rules

These rules override any conflicting presentation detail below. Keep the review surface focused on the decision rather than generic editorial ceremony.

- **Show live context.** Present the preceding sentence, the sentence under review, and the following sentence together. The preceding sentence must come from the current working draft, so an already accepted revision appears in context. Bold only the sentence under review.
- **Keep diagnosis in context.** Do not create a separate original-diagnosis or sentence-role section. If an editorial observation is useful, put one concise comment directly below the context. Omit it when there is nothing specific to say.
- **Make changes inspectable.** Show A, B, C, and Keep original as comparable complete-sentence choices. Retain inline deletion and insertion markers for every changed option. Keep original has the same visual weight, but no added advice or warning.
- **Use the popup when it is available.** If the \`paper_review_render_decision\` MCP tool is available, call it after preparing the context and candidates. Give it the full current-draft context, diff spans, concrete change notes, and only the comments/cautions/recommendation rationale that are genuinely useful. Let the popup collect A/B/C/K or More Thoughts; do not repeat the whole comparison in chat. Treat its follow-up message as the author's explicit reply. After an ordinary popup choice, apply and log it, then immediately call the popup for the next unreviewed sentence; do not wait for another chat reply. More Thoughts remains on the current sentence and produces a fresh set of candidates. If the tool is unavailable, use the text presentation below.
- **Advise only when it helps.** Always state the edit level and the concrete change. Add an editorial suggestion only when it would change the author's decision. Add a caution when a candidate materially affects evidence strength, causality, scope, or another fragile part of the meaning.
- **Recommend sparingly.** Name a recommended option only when there is a specific, non-generic reason. If another option carries a meaningful risk, say so alongside the recommendation; otherwise do not pad the comparison with stock rationale.
- **Treat more thoughts as steering.** A free-text more-thoughts response is direction for a new set of candidates, not final wording. Generate revised options for the same sentence and wait again. Use text verbatim only when the author explicitly identifies it as final wording.
- **Apply ordinary choices immediately.** An unambiguous A/B/C/K reply is the author's confirmation: apply and log it without asking a second confirmation question. In popup mode, immediately advance to and render the next sentence after that log write. Free-text steering is complete only when the author indicates they have finished giving the direction; it regenerates the current sentence instead of advancing.
- **Expose learned preferences.** Whenever a preference is newly added or materially revised, show a concise learned-preferences list containing only memories that have actually been recorded in the style profile.

## Ground rules on Codex

This skill is a long interactive loop, which cuts against the finish-everything-in-one-turn habit. Three rules keep it honest:

- **One choice, one turn.** Whenever you present text-only options — a sentence's rewrites, the opening pace/calibration questions, a paragraph-level fix — end your turn right there and wait for the reply. Never pick an option for the author, never edit ahead of their answer, never batch several sentences' edits into one unconfirmed sweep. For a popup, an A/B/C/K click is the completed reply: apply it, then render exactly one next-sentence popup without an intervening chat confirmation. If you catch yourself writing past a pending choice, stop and cut the overreach.
- **Write access.** Phase 0 creates a workspace next to the paper. If the sandbox blocks writes there, don't fight it — ask the author to approve the write (or rerun in a workspace-write / trusted session) and pause until they do.
- **Diff markers must actually render.** Options are shown as inline diffs — ~~strikethrough~~ for deletions, **bold** for insertions. The first time you present one, ask whether the marks display properly in the author's interface; if they don't, switch to wdiff-style `[-deleted-]` / `{+inserted+}` markers for the rest of the session and record the switch in `style-profile.md`.

## The stop-slop principles

These are the patterns you are hunting for. Apply them as judgment, not as a checklist to satisfy — a sentence can break a "rule" and still be the best version.

1. **Cut filler.** Remove throat-clearing openers ("It is important to note that"), emphasis crutches ("very", "really", "significantly"), and adverbs that do no work.
2. **Break formulaic structures.** Avoid binary contrasts ("not X, but Y"), negative listings, dramatic one-word fragments, rhetorical question setups, and false agency.
3. **Prefer active voice.** Find the actor and make them the subject. "We measured" beats "measurements were taken". (Academic convention sometimes wants passive — respect the author's field norms.)
4. **Be specific.** Replace vague declaratives ("the results are significant") with the actual claim. Watch lazy extremes ("always", "never", "every") standing in for a real bound.
5. **Put the reader in the room.** Concrete beats abstract. Name the mechanism, the number, the object.
6. **Vary rhythm.** Mix sentence lengths. Two items often beat three. Avoid em-dashes if the author doesn't already use them.
7. **Trust the reader.** State findings directly. Drop the softening and the over-explanation.
8. **Cut quotables.** If a sentence sounds engineered to be tweeted, rewrite it plainly.
9. **Write for the reader, not the insider.** Unnecessary jargon is a tell of its own kind — it signals an author writing to prove membership rather than to be understood. Translate any term that has a plain equivalent, expand each acronym on first use, and unpack notation a reader can't be assumed to carry in their head. When jargon is genuinely load-bearing — a field term with no substitute — keep it, but make the sentence around it do the work of carrying someone from one subfield over. Density the argument needs, keep; density that only flatters the writer, cut.

These nine principles are self-sufficient — don't go hunting for external phrase lists.

For papers, add three domain constraints on top: **never alter meaning** — a tighter sentence that changes a claim is a failure, and meaning lives in more places than the main verb: hedges, bounds, quantifiers, units, numbers, polarity, causal direction — **leave math, citations, labels, and defined terms untouched**, and **match field register** — a Nature letter and a math proof slop differently.

## Two things the sentence loop can miss

Fixing one line at a time is necessary but not sufficient. Two defects only surface when you lift your eyes from the single sentence — keep both in view throughout.

**Read as the reader, not the author.** The author knows what they mean; the reader has only the words on the page. Every so often, drop the editor's hat and read a passage cold — as someone who knows the field but has never seen this paper. Where would they stall? An undefined term, a pronoun with no clear antecedent, a claim that quietly assumes three steps the author skipped, an acronym introduced fifty lines ago — and, most often, a concept that gets *used* well before it gets *defined*. Forward references like that are nearly invisible to the author, who has the whole paper in their head, and nearly fatal to the reader, who is meeting the term for the first time with no anchor. Track where each key term, symbol, and acronym is first introduced versus where it's first used; when use precedes definition, flag it. Each of those sentences is locally fine, which is exactly why a sentence-by-sentence pass walks right past them. This reader's-eye reading is the lens behind principle 9, and it is the test for whether a rewrite actually helped: not "is this cleaner?" but "does this land for someone who isn't already inside the author's head?"

**Mind the paragraph, not just the sentence.** A paragraph has a shape, and in most academic prose that shape is general-to-specific: the opening sentence states the paragraph's claim, and everything after it earns that claim. Check that each paragraph's opener actually announces what the paragraph delivers; a buried or missing topic sentence is one of the most common structural defects, and no sentence-level edit will fix it. Then check that paragraphs connect: each should pick up where the last left off (given-new flow), so the reader never wonders why this paragraph follows that one. Watch both failure modes — a missing transition that drops the reader, and its opposite, a mechanical connective ("Furthermore", "Moreover", "Additionally") propped in place of a real logical link (that one is also slop). These are supra-sentence problems; you handle them at paragraph boundaries, not inside a single sentence's rewrite.

## Phase 0 — Set up the workspace

1. **Locate the paper** from the request that invoked this skill. If no path was given, ask for it and wait. Accept `.tex`, `.md`, `.txt`. For a folder, prefer `.tex`, then `.md`. If only a PDF exists, a text source must be extracted first (the `pdf` skill can help) — this skill edits text, not PDFs. Before settling on a `.tex` source, check it for active `\input{}` / `\include{}` lines (a quick grep, ignoring commented ones): a multi-file paper revised through its main file alone gets silently half-edited. If any are found, surface them and ask the author to either provide one flattened, self-contained file or confirm the scope is just this file.

2. **Check for an existing revision** before creating anything. If `<paper-stem>-revision/` already exists with a `revision-log.md`, first verify it belongs to this source: the log header records the source's filename and SHA-256 (note `paper.tex` and `paper.md` share a stem and would collide on the same workspace). If they match, this is a resume — skip to "Resuming" below; if they don't, stop and ask the author instead of touching the workspace.

3. **Build the workspace** as a sibling of the paper:

```text
<paper-stem>-revision/
├── original/            # untouched backup — never edited
│   └── <paper filename>
├── working/             # the live copy you edit in place
│   └── <paper filename>
├── revision-log.md      # every sentence: id, status, original, chosen, fixes
└── style-profile.md     # evolving model of the author's voice + preferences
```

Copy the source into both `original/` and `working/`. From here on, every edit targets `working/` only. The `original/` copy is the safety net and the basis for the final diff.

4. **Seed the two tracking files** from the templates in [references/templates.md](references/templates.md), recording the source's filename and SHA-256 in the log header (`shasum -a 256 <source>` — one command, once per session). Tell the author the workspace is ready and where it is.

## Phase 1 — Read the whole paper and profile the voice

Resist the urge to start editing immediately. Read `working/` end to end first, for two reasons: you cannot judge a sentence without its surrounding argument, and you need the author's baseline voice before you change a word of it.

While reading, fill in `style-profile.md` from the **existing prose** (this is your prior, before the author has chosen anything):

- Typical sentence length and how much it varies.
- Register: formal vs. conversational, "we" vs. passive vs. "the authors".
- Field and subfield conventions you can infer (notation density, hedging norms).
- Recurring vocabulary and any signature constructions worth preserving.
- Quirks: does the author already use em-dashes, semicolons, parentheticals? If so they are fair game; if not, don't introduce them.

This profile is what keeps your rewrites sounding like the author instead of like a generic editor. Update it continuously in Phase 2. While you're at it, skim [references/register-calibration.md](references/register-calibration.md) once — corpus-measured diction, tense, and connector calibration to draw on when composing options; it is calibration, not law, and the author's field norms win.

The same whole-paper read is your one chance to see the structure before you start editing inside it, so map it now. As you go, record in `revision-log.md` under a **Structure notes** heading: each paragraph's topic sentence (or a note that it lacks one), any transition between paragraphs that drops the reader, and a running **term ledger** of key terms, symbols, and acronyms — each one's canonical form, where it's introduced, whether it's used anywhere earlier, and any synonym drift (the same object surfacing as "framework", "pipeline", and "approach" is a reader-stall, not variety). This ledger is what lets you catch use-before-define and terminology-drift defects in Phase 2, which you could never see one sentence at a time.

Then segment the prose into reviewable sentences with stable IDs (`S001`, `S002`, …). Segmentation in LaTeX and Markdown has real pitfalls (abbreviations, math, citations, environments) — follow [references/segmentation.md](references/segmentation.md). Record the total count and a sentence-id map in `revision-log.md` so progress is trackable and resumable. Tell the author how many prose sentences there are so they know the scope.

Before the loop starts, ask the two setup questions in one short message — then end your turn and wait. First, let the author set the pace: stop at **every** sentence (full control), or only at sentences you would actually change — in that mode clean sentences are logged as `kept` automatically and reported in batches ("S010–S014 clean, skipped"). Second, calibrate cheaply: target venue or reader, initial edit aggressiveness, any off-limits sections ("don't touch Methods"), and — when it isn't already obvious — the author's first language, which switches on the L2-interference lens. Seed `style-profile.md` with the answers, and let the author switch pace at any break point — but remember the real learning comes from their sentence choices, not the questionnaire.

## Phase 2 — Revise sentence by sentence

Loop over unreviewed sentences in order. For each one:

**1. Show it in context.** Display the previous sentence (as quoted context), the current sentence, and the next sentence. Context prevents you from "fixing" a sentence in a way that breaks the flow into the next claim.

**2. Judge it.** Decide which stop-slop patterns, if any, actually apply, and whether the meaning has any fragile parts you must preserve — hedges, bounds, quantifiers, units, numbers, defined terms, polarity, and causal direction ("may be associated with" flattened into "caused" is a rejected rewrite, not a style win). Then run three quick editorial lenses:

- **Job.** A sentence should do one job — background, gap, method, result, comparison, implication, or limitation. Two jobs crammed into one sentence is a reason to split or subordinate, and a natural Bold.
- **Hedge and verb.** Hedges belong on interpretation, not observation: the observation sentence reads assertive with its number, and the "may"/"suggests" moves to the meaning sentence; verbs should sit on the rung the evidence supports (show/demonstrate ≫ suggest/indicate ≫ may reflect) — see [references/register-calibration.md](references/register-calibration.md). Repositioning a hedge or moving a verb up the ladder touches claim strength, so offer it only as an explicitly flagged option, never folded silently into a rewrite.
- **Overclaim.** Flag prove, conclusively, unprecedented, best, superior, unqualified first — and a claim missing its boundary, or correlation dressed as mechanism. Propose a bounded alternative ("to our knowledge", "in this system") and let the author decide, exactly like a use-before-define flag.

Read it once more as the reader, not the author: is there jargon with a plainer equivalent, an acronym not yet expanded, a term used here that your term ledger says isn't defined until later, or a term drifting from its ledgered form? Those are reader-stalls worth fixing even when the sentence is otherwise clean. If the style profile marks the author as writing in a second language (or the patterns keep appearing), add the interference lens: missing or misused articles, comma-spliced clause chains, topic-comment word order, a topic noun repeated where English wants a pronoun, vague attributions ("many studies have shown"), and hedging calibrated lower than the evidence — and when restoring a logical link, use the smallest connective that does the job, never a mechanical one. If the sentence is both clean and clear to an outside reader and in the author's voice, don't manufacture problems to look busy: in stop-at-every-sentence mode, say so plainly and offer to keep it — a fast "this one's clean, keep it?" is a good outcome; in flag-only mode, log it as `kept` and move on, reporting skipped ranges at the next stop. When the sentence opens or closes a paragraph, also weigh its structural job: does the opener announce the paragraph's claim, does the closer hand off to the next paragraph? Let that shape the rewrites.

**3. Offer three versions as a spectrum.** When a sentence does need work, generate exactly three rewrites at increasing edit distance, each obeying the style-profile and the term ledger (never introduce a synonym for a ledgered term to vary the prose — elegant variation is its own tell), and each changing nothing about the meaning:

- **Light** — minimal touch-up: fix the one clearest tell, leave structure intact.
- **Medium** — a genuine rewrite of the sentence for clarity and rhythm.
- **Bold** — rethink the sentence; may merge with a neighbor or recast the framing.

The spectrum is deliberate. The author's pick tells you how aggressive they want you to be, which sharpens the *next* sentence's options. Make the three meaningfully different — three near-identical rewrites waste the choice.

**4. Present the comparison, then stop.** Lay the full choice out in your message, in the language the author is conversing in:

- The **original sentence**, quoted in full and labeled as the original.
- Each candidate as a **complete sentence**, marked up as an inline diff against the original — ~~strikethrough~~ for deleted words, **bold** for insertions (or the `[-del-]`/`{+add+}` markers if that's what this session settled on) — so the author sees exactly where each option touches the sentence. (For a Bold rewrite that merges a neighbor, diff against both original sentences together.)
- When **Keep original** is on offer, list it the same way: the complete unchanged sentence, marked "Changes: none" — every option reads as a full sentence, including that one.
- Under each candidate, one line naming the edit level and what it fixes, e.g. "Medium — cuts the filler opener; replaces vague 'significantly' with the number."

For example:

> **S012 · Original:** It is important to note that the results were significantly improved.
>
> **A · Light** — cut the filler opener
> ~~It is important to note that the~~ **The** results were significantly improved.
>
> **B · Medium** — cut filler; replace "significantly" with the number
> ~~It is important to note that the~~ **The** results ~~were significantly improved~~ **improved by 23%**.

Close the text-only fallback with a one-line reply key in the author's language, e.g.: `A / B / C picks a version · K keeps the original · type your own sentence to use it verbatim · anything else steers a redo`. Then **end your turn and wait**. Do not move to the next sentence in the same message. The popup flow instead advances immediately after the author clicks A/B/C/K. Use this same presentation for paragraph-level fixes at checkpoints.

**5. Interpret the reply:**

- **A / B / C** (or 1 / 2 / 3, any case) → apply that version. **K / "keep"** → keep the original (no edit).
- **A full sentence** → treat it as their final wording; apply it verbatim. If it's ambiguous whether they meant a final sentence or an instruction, ask once.
- **An instruction** ("shorter", "keep the citation inline", "less formal", "I like B but drop the adverb") → this is steering, not a choice. Generate three new versions guided by it and stay on the same sentence. This loop is where the author teaches you their taste — treat their instruction as a rule for this sentence *and* a signal for future ones.
- **"undo S012"** (or equivalent in any language) → restore that sentence's original text from the log, set its status back to pending, and confirm.
- **Anything you can't parse** (a stray letter, an empty-looking reply) → ask, never guess.

**6. Apply and log.** Edit `working/` to the chosen text (skip if Keep original). If the chosen rewrite merged neighboring sentences, mark the absorbed sentence's status as `merged into SXXX` in the sentence map and skip it when advancing — IDs never renumber. Append to `revision-log.md`: the sentence id, original, final text, which version they picked, and the fixes applied. Make this the turn's single log write, placed just before you present the next choice: in the same edit, refresh the **Pending decision** section to the sentence and options you are about to show (and clear the one just committed) — an interrupted session then reads back exactly where it stopped, at no extra runtime cost. This file is the record of what's been reviewed — keep it current so a resume is exact.

**7. Learn.** Update `style-profile.md` with what this choice revealed: their preferred edit aggressiveness, words or constructions they consistently keep or kill, how they handle hedging. Reference [references/preference-learning.md](references/preference-learning.md) for what signals to extract and how to let them shift your future options. The goal is concrete: by sentence 30 you should be proposing options that need far less steering than at sentence 3.

**8. Advance** to the next unreviewed sentence.

**Paragraph checkpoints.** When you finish the last sentence of a paragraph, pause for a short paragraph-level look — the view the sentence loop can't give you. Four questions: does the paragraph lead with a clear topic sentence and support it, or is the claim buried? Does it flow from the previous paragraph and into the next, or is a transition missing or merely mechanical? Does any term land before it's defined — or drift from its ledgered form — per your term ledger? And is the closing sentence sagging — paragraph-final sentences are often the longest and weakest? If something's off, offer a paragraph-level fix the same way you offer sentence edits — propose a concrete change (promote or rewrite the topic sentence, add a real transition, move a definition earlier), present it with the same diff format, end your turn, and wait for the choice; log it against the relevant sentence ids. Keep these checkpoints lighter and rarer than the sentence loop; most paragraphs will pass.

Keep the rhythm humane. Offer the author natural break points ("we've done 20 of 140 — keep going or pause?"). They can stop anytime; the log and profile make resuming seamless.

## Resuming

When `<paper-stem>-revision/` already exists: first re-verify the source's identity — recompute `shasum -a 256` on the source file and compare filename and hash against the log header (one command; this catches both a source edited outside the session and a `paper.tex`/`paper.md` stem collision). On a mismatch, stop and ask: continuing on `working/` would silently drop the author's outside edits when they later copy it back over the source. If it matches, read `revision-log.md` to find the last reviewed sentence and any **Pending decision**, and read `style-profile.md` to restore everything you learned about the author. Re-read `working/` for current context, then continue — re-present an interrupted pending decision if one is recorded, otherwise pick up at the first unreviewed sentence. Confirm the resume point with the author before diving back in.

## Finishing

When the author stops or you reach the end:

- Summarize what changed: sentences reviewed, edited, and kept.
- Show a diff between `original/` and `working/` so they see the whole revision at a glance (`diff -u original/<file> working/<file>`, or a section summary if it's large).
- **Compile the PDF.** When the full pass is complete, build `working/<file>` automatically so the author ends with a finished PDF; if they stopped early, offer it instead of assuming.
  - `.tex` — prefer `latexmk -pdf -interaction=nonstopmode` (switch to `-xelatex`/`-lualatex` if the document requires it; fall back to manual `pdflatex`/`bibtex` passes when latexmk is missing). Papers rarely live alone: if figures, `.bib` files, or custom classes sit next to the original, make them resolvable — prepend the original's directory to `TEXINPUTS`/`BIBINPUTS`, or copy the working file into the paper's own folder under a distinct name (`<stem>-revised.tex`) and compile there. Never overwrite any of the author's files.
  - `.md` — `pandoc` to PDF if available.
  - `.txt`, or no toolchain installed — skip, and tell the author how to compile it themselves.
  - On failure, compile `original/` the same way as a control: if the original fails too, the problem predates the revision — report it and move on. If only `working/` fails, an edit introduced it — trace the offending sentence via `revision-log.md`, fix it (through the author's choice if prose must change), and rebuild. Two debugging rounds max; report honestly rather than thrash.
  - Tell the author where the PDF landed.
- The edited paper is `working/<file>`; the backup is untouched in `original/`. Leave it to the author to copy `working/` back over their source — don't overwrite their original file yourself.

'use client';

import { useEffect, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronRight,
  CircleHelp,
  FileText,
  Keyboard,
  Lightbulb,
  MessageSquareText,
  MoreHorizontal,
  PenLine,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Undo2,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
} from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';

type Choice = 'A' | 'B' | 'C' | 'K' | 'MORE';
type Language = 'en' | 'zh';
type DiffPart = { kind: 'keep' | 'add' | 'remove'; text: string };
type LocalizedText = Record<Language, string>;
type RevisionOption = {
  key: Exclude<Choice, 'K' | 'MORE'>;
  label: LocalizedText;
  level: LocalizedText;
  note: LocalizedText;
  comment?: LocalizedText;
  alert?: LocalizedText;
  parts: DiffPart[];
  tone: LocalizedText;
};
type Recommendation = {
  option: Exclude<Choice, 'MORE'>;
  label: LocalizedText;
  reasons: Record<Language, string[]>;
  alternatives: Array<{ option: Exclude<Choice, 'MORE'>; note: LocalizedText }>;
};
type ReviewSentence = {
  sentenceId: string;
  chapter: LocalizedText;
  context: { previous: string; current: string; next: string };
  editorialComment?: LocalizedText;
  options: RevisionOption[];
  recommendation: Recommendation | null;
};

const firstSentenceOptions: RevisionOption[] = [
  {
    key: 'A',
    label: { zh: '简洁', en: 'Direct' },
    level: { zh: '轻度修改', en: 'Light edit' },
    note: { zh: '去除冗余开头，让主张更直接。', en: 'Removes the redundant opener and states the claim more directly.' },
    alert: { zh: '“demonstrate” 改为 “show” 后仍是较强表述；若证据只是统计关联，建议优先考虑 B 或 C。', en: '“Show” remains a relatively strong claim. If the evidence is only statistical association, B or C may be safer.' },
    parts: [
      { kind: 'remove', text: 'Moreover, our results demonstrate that ' },
      { kind: 'add', text: 'Our results show that ' },
      { kind: 'keep', text: 'the proposed method consistently improves reconstruction quality across ' },
      { kind: 'remove', text: 'all of the ' },
      { kind: 'keep', text: 'evaluated datasets.' },
    ],
    tone: { zh: '最直接', en: 'Most direct' },
  },
  {
    key: 'B',
    label: { zh: '平衡', en: 'Balanced' },
    level: { zh: '中度修改', en: 'Medium edit' },
    note: { zh: '保留学术语气，同时避免过度强调。', en: 'Retains an academic tone while avoiding overstatement.' },
    comment: { zh: '建议优先考虑：语气与证据强度更匹配，同时读起来更紧凑。', en: 'Worth considering first: it better matches the evidence while reading more compactly.' },
    alert: { zh: '“demonstrate” 改为 “indicate” 会有意降低主张强度；请确认这符合数据所能支持的证据层级。', en: 'Changing “demonstrate” to “indicate” deliberately softens the claim; make sure that matches what the data can support.' },
    parts: [
      { kind: 'remove', text: 'Moreover, our results demonstrate that ' },
      { kind: 'add', text: 'The results indicate that ' },
      { kind: 'keep', text: 'the proposed method improves reconstruction quality consistently across ' },
      { kind: 'remove', text: 'all of the ' },
      { kind: 'keep', text: 'evaluated datasets.' },
    ],
    tone: { zh: '推荐', en: 'Recommended' },
  },
  {
    key: 'C',
    label: { zh: '谨慎', en: 'Cautious' },
    level: { zh: '深度改写', en: 'Deep rewrite' },
    note: { zh: '降低措辞强度，使结论更为审慎。', en: 'Softens the wording to make the conclusion more cautious.' },
    comment: { zh: '适合你希望更强调跨数据集结果，并接受改为关联性表述时。', en: 'Useful if you want to foreground cross-dataset results and accept an associative framing.' },
    alert: { zh: '改为 “was associated with” 后，不再暗示该方法直接导致提升；这是实质性的论断强度变化。', en: '“Was associated with” no longer implies the method directly caused the improvement; this materially changes the strength of the claim.' },
    parts: [
      {
        kind: 'remove',
        text: 'Moreover, our results demonstrate that the proposed method consistently improves reconstruction quality across all of the datasets that we evaluated. ',
      },
      {
        kind: 'add',
        text: 'Across the evaluated datasets, the proposed method was associated with consistent improvements in reconstruction quality.',
      },
    ],
    tone: { zh: '最审慎', en: 'Most cautious' },
  },
];

const sections = [
  { label: { zh: '摘要', en: 'Abstract' }, count: '8 / 8' },
  { label: { zh: '引言', en: 'Introduction' }, count: '12 / 26' },
  { label: { zh: '方法', en: 'Methods' }, count: '0 / 18' },
  { label: { zh: '结果', en: 'Results' }, count: '0 / 21' },
  { label: { zh: '讨论', en: 'Discussion' }, count: '0 / 13' },
];

const preferenceMemories = [
  {
    label: { zh: '沟通语言', en: 'Working language' },
    detail: { zh: '界面与说明跟随你的语言。', en: 'The interface and guidance follow your working language.' },
  },
  {
    label: { zh: '修改透明度', en: 'Change transparency' },
    detail: { zh: '保留新增与删除标记，方便逐处核对改动。', en: 'Keep additions and deletions visible for line-by-line checking.' },
  },
  {
    label: { zh: '建议呈现', en: 'When to advise' },
    detail: { zh: '只有在有具体理由或风险时，才显示建议、提醒和推荐理由。', en: 'Show advice, cautions, and recommendation reasons only when there is a concrete reason or risk.' },
  },
  {
    label: { zh: '更多想法', en: 'More thoughts' },
    detail: { zh: '把它视为下一轮候选的方向，而不是你的最终定稿。', en: 'Treat this as direction for another round of candidates, not as final wording.' },
  },
];

const firstRecommendation: Recommendation = {
  option: 'B',
  label: { zh: '平衡', en: 'Balanced' },
  reasons: {
    zh: [
      '用 “indicate” 替代 “demonstrate”，使结论强度更符合一般结果陈述的证据层级。',
      '删除机械连接词与冗余范围表达，句子更紧凑，但仍保留跨数据集的比较范围。',
      '与当前文风偏好一致：正式、克制，并让数据本身承担论证。',
    ],
    en: [
      'Replacing “demonstrate” with “indicate” better calibrates the claim to the usual evidence level of a results statement.',
      'It removes the mechanical connector and redundant scope wording while retaining the cross-dataset comparison.',
      'It matches the current preference for formal, restrained prose that lets the data do the arguing.',
    ],
  },
  alternatives: [
    {
      option: 'A',
      note: {
        zh: '“show” 仍是较强表述；若证据只是统计关联，建议不要选 A。',
        en: '“Show” remains a strong claim; avoid A if the evidence is only statistical association.',
      },
    },
    {
      option: 'C',
      note: {
        zh: '会改为关联性表述，明显削弱方法带来提升的论断；仅在你确实需要更保守时考虑。',
        en: 'It shifts to an associative statement and materially weakens the claim that the method caused the improvement; use it only if you want to be more conservative.',
      },
    },
  ],
};

// Context is read from the current working draft, not the untouched original.
// Therefore, a previously accepted revision appears here as its updated text.
const firstSentenceContext = {
  previous:
    'Existing approaches often require carefully tuned priors, limiting their transferability to new acquisition settings.',
  current:
    'Moreover, our results demonstrate that the proposed method consistently improves reconstruction quality across all of the datasets that we evaluated.',
  next:
    'This generality is particularly useful when only limited task-specific calibration data are available.',
};

const reviewSentences: ReviewSentence[] = [
  {
    sentenceId: '12',
    chapter: { zh: '引言 · 第 3 段', en: 'Introduction · Paragraph 3' },
    context: firstSentenceContext,
    editorialComment: {
      zh: '“Moreover” 缺少真实逻辑关系；“demonstrate” 的证据强度偏高，建议在候选版本中调整。',
      en: '“Moreover” does not express a real logical link, and “demonstrate” overstates the evidence; the candidates address both points.',
    },
    options: firstSentenceOptions,
    recommendation: firstRecommendation,
  },
  {
    sentenceId: '13',
    chapter: { zh: '引言 · 第 3 段', en: 'Introduction · Paragraph 3' },
    context: {
      previous: firstSentenceContext.current,
      current: firstSentenceContext.next,
      next: 'We therefore evaluate the method under acquisition shifts not represented during training.',
    },
    editorialComment: {
      zh: '这一句可以更紧凑地把“泛化性”与有限校准数据的实际意义连起来。',
      en: 'This sentence can connect broad applicability to limited calibration data more compactly.',
    },
    options: [
      {
        key: 'A',
        label: { zh: '简洁', en: 'Direct' },
        level: { zh: '轻度修改', en: 'Light edit' },
        note: { zh: '删去抽象名词，让条件更直接。', en: 'Removes an abstract noun and states the condition more directly.' },
        parts: [
          { kind: 'remove', text: 'This generality is particularly useful when only ' },
          { kind: 'add', text: 'This is particularly useful when ' },
          { kind: 'keep', text: 'limited task-specific calibration data are available.' },
        ],
        tone: { zh: '最直接', en: 'Most direct' },
      },
      {
        key: 'B',
        label: { zh: '平衡', en: 'Balanced' },
        level: { zh: '中度修改', en: 'Medium edit' },
        note: { zh: '明确指代方法的适用范围，同时保留审慎语气。', en: 'Makes the method’s scope explicit while retaining a measured tone.' },
        comment: { zh: '建议优先考虑：它避免了 “generality” 的空泛指代。', en: 'Worth considering first: it avoids the vague reference created by “generality”.' },
        parts: [
          { kind: 'remove', text: 'This generality is particularly useful when only ' },
          { kind: 'add', text: 'This broad applicability is particularly useful when ' },
          { kind: 'keep', text: 'limited task-specific calibration data are available.' },
        ],
        tone: { zh: '推荐', en: 'Recommended' },
      },
      {
        key: 'C',
        label: { zh: '审慎', en: 'Cautious' },
        level: { zh: '深度改写', en: 'Deep rewrite' },
        note: { zh: '将结论改为可能性表述。', en: 'Recasts the claim as a possibility.' },
        alert: { zh: '“may be useful” 会降低结论力度；仅在结果并未直接支持该实际用途时考虑。', en: '“May be useful” weakens the conclusion; use it only if the results do not directly support this practical implication.' },
        parts: [
          { kind: 'remove', text: 'This generality is particularly useful when only limited task-specific calibration data are available.' },
          { kind: 'add', text: 'This broad applicability may be useful when task-specific calibration data are limited.' },
        ],
        tone: { zh: '最审慎', en: 'Most cautious' },
      },
    ],
    recommendation: {
      option: 'B',
      label: { zh: '平衡', en: 'Balanced' },
      reasons: {
        zh: ['“broad applicability” 的指代更明确，能承接前句的跨数据集结果。'],
        en: ['“Broad applicability” is more explicit and connects naturally to the preceding cross-dataset result.'],
      },
      alternatives: [
        { option: 'C', note: { zh: '会减弱实际意义的结论力度。', en: 'It weakens the practical-implication claim.' } },
      ],
    },
  },
  {
    sentenceId: '14',
    chapter: { zh: '引言 · 第 3 段', en: 'Introduction · Paragraph 3' },
    context: {
      previous: firstSentenceContext.next,
      current: 'We therefore evaluate the method under acquisition shifts not represented during training.',
      next: 'The resulting protocol isolates robustness from gains attributable solely to in-distribution tuning.',
    },
    options: [
      {
        key: 'A',
        label: { zh: '简洁', en: 'Direct' },
        level: { zh: '轻度修改', en: 'Light edit' },
        note: { zh: '删除冗余动词短语。', en: 'Removes a redundant verb phrase.' },
        parts: [
          { kind: 'remove', text: 'We therefore evaluate the method under acquisition shifts not ' },
          { kind: 'add', text: 'We evaluate the method under acquisition shifts absent ' },
          { kind: 'keep', text: 'from training.' },
        ],
        tone: { zh: '最直接', en: 'Most direct' },
      },
      {
        key: 'B',
        label: { zh: '平衡', en: 'Balanced' },
        level: { zh: '中度修改', en: 'Medium edit' },
        note: { zh: '保留评估逻辑，语序更顺畅。', en: 'Retains the evaluation logic with a smoother sentence order.' },
        parts: [
          { kind: 'remove', text: 'We therefore evaluate the method under acquisition shifts not represented during training.' },
          { kind: 'add', text: 'We therefore evaluate the method under acquisition shifts that were absent from the training data.' },
        ],
        tone: { zh: '最平衡', en: 'Most balanced' },
      },
      {
        key: 'C',
        label: { zh: '审慎', en: 'Cautious' },
        level: { zh: '深度改写', en: 'Deep rewrite' },
        note: { zh: '改为描述测试条件的短句。', en: 'Recasts the statement as a description of the test condition.' },
        parts: [
          { kind: 'remove', text: 'We therefore evaluate the method under acquisition shifts not represented during training.' },
          { kind: 'add', text: 'Our evaluation includes acquisition shifts absent from the training data.' },
        ],
        tone: { zh: '最审慎', en: 'Most cautious' },
      },
    ],
    recommendation: null,
  },
];

function finalText(parts: DiffPart[]) {
  return parts
    .filter((part) => part.kind !== 'remove')
    .map((part) => part.text)
    .join('');
}

const uiCopy = {
  zh: {
    productSubtitle: '论文逐句修改工作台',
    logSynced: '修订日志已同步到本地',
    help: '帮助',
    reviewNext: '审阅下一句',
    paperStructure: '论文结构',
    revisionProgress: '修订进度',
    session: '本次会话',
    elapsed: '已进行 18 分钟',
    undo: '可撤销 2 次修改',
    chapter: '引言 · 第 3 段',
    sentenceActions: '更多句子操作',
    waitingDecision: '有一句正等待你的决定',
    openOptions: '打开选项',
    accepted: (count: number) => `已接受 ${count} 句`,
    revised: (count: number) => `已修改 ${count} 句`,
    preferenceProfile: '你的偏好档案',
    learning: '持续更新',
    profileDescription: '只展示已经从你的明确选择中写入的记忆。',
    ideaRecorded: '已记录修改想法',
    revisionRecorded: '已写入修订日志',
    keptOriginal: '已保留原句。',
    regenerateCandidates: '将根据你的想法重新生成候选。',
    appliedRewrite: (label: string) => `已选用“${label}”改写。`,
    sentenceCounter: (current: string, total: number) => `第 ${current} 句 / 共 ${total} 句`,
    contextAndOriginal: '上下文与原句',
    contextRange: '第 11–13 句',
    previousSentence: '上一句',
    currentSentence: '当前句',
    nextSentence: '下一句',
    editingComment: '编辑意见：',
    commentText: '“Moreover” 缺少真实逻辑关系；“demonstrate” 的证据强度偏高，建议在候选版本中调整。',
    chooseVersion: '选择一个改写版本',
    shortcutHint: '按 1 / 2 / 3 快速选择',
    recommended: '（推荐）',
    changeNote: '改动说明：',
    editingAdvice: '编辑建议：',
    changeAlert: '修改提醒：',
    keepOriginal: '保留原句',
    noChanges: '不修改',
    recommendationTitle: '推荐选择：',
    recommendationReasons: '推荐理由',
    alternativeCautions: '其他选项需要注意',
    moreIdeas: '更多想法',
    moreDescription: '补充方向后，系统会据此重出候选',
    morePlaceholder: '例如：更短一点；保留 all；不要弱化结论…',
    decideLater: '稍后决定',
    confirmSelection: '确认选择',
  },
  en: {
    productSubtitle: 'Sentence-level paper revision workspace',
    logSynced: 'Revision log synced locally',
    help: 'Help',
    reviewNext: 'Review next sentence',
    paperStructure: 'Paper structure',
    revisionProgress: 'Revision progress',
    session: 'This session',
    elapsed: '18 minutes elapsed',
    undo: '2 edits can be undone',
    chapter: 'Introduction · Paragraph 3',
    sentenceActions: 'More sentence actions',
    waitingDecision: 'One sentence is waiting for your decision',
    openOptions: 'Open choices',
    accepted: (count: number) => `${count} accepted`,
    revised: (count: number) => `${count} revised`,
    preferenceProfile: 'Your preference profile',
    learning: 'Learning',
    profileDescription: 'Only memories inferred from your explicit choices are shown here.',
    ideaRecorded: 'Guidance recorded',
    revisionRecorded: 'Revision logged',
    keptOriginal: 'The original sentence was kept.',
    regenerateCandidates: 'New candidates will be generated from your guidance.',
    appliedRewrite: (label: string) => `Applied the “${label}” rewrite.`,
    sentenceCounter: (current: string, total: number) => `Sentence ${current} of ${total}`,
    contextAndOriginal: 'Context and original',
    contextRange: 'Sentences 11–13',
    previousSentence: 'Previous',
    currentSentence: 'Current',
    nextSentence: 'Next',
    editingComment: 'Editorial note:',
    commentText: '“Moreover” does not express a real logical link, and “demonstrate” overstates the evidence; the candidates address both points.',
    chooseVersion: 'Choose a revision',
    shortcutHint: 'Press 1 / 2 / 3 to choose',
    recommended: ' (recommended)',
    changeNote: 'What changed:',
    editingAdvice: 'Editorial advice:',
    changeAlert: 'Caution:',
    keepOriginal: 'Keep original',
    noChanges: 'No changes',
    recommendationTitle: 'Recommended:',
    recommendationReasons: 'Why this option',
    alternativeCautions: 'Points to consider in the others',
    moreIdeas: 'More thoughts',
    moreDescription: 'Add direction and I will generate another set of candidates',
    morePlaceholder: 'For example: make it shorter; keep “all”; do not soften the conclusion…',
    decideLater: 'Decide later',
    confirmSelection: 'Confirm selection',
  },
} as const;

function OptionCard({
  option,
  selected,
  onSelect,
  language,
  recommended,
}: {
  option: RevisionOption;
  selected: Choice | null;
  onSelect: (key: Choice) => void;
  language: Language;
  recommended: boolean;
}) {
  const isSelected = selected === option.key;
  const t = uiCopy[language];

  return (
    <Button
      variant="outline"
      onClick={() => onSelect(option.key)}
      className={`group h-auto w-full min-w-0 items-start justify-start whitespace-normal rounded-xl border px-4 py-3 text-left shadow-none transition-all ${
        isSelected
          ? 'border-[#1f5e62] bg-[#f1f7f5] ring-2 ring-[#1f5e62]/15'
          : 'border-[#d9d4c9] bg-[#fffefa] hover:border-[#a8bbb7] hover:bg-[#f8faf7]'
      }`}
    >
      <span
        className={`mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${
          isSelected
            ? 'border-[#1f5e62] bg-[#1f5e62] text-white'
            : 'border-[#c9c4b8] bg-white text-[#57544d] group-hover:border-[#6f8985]'
        }`}
      >
        {isSelected ? <Check className="size-3.5" /> : option.key}
      </span>
      <span className="min-w-0 flex-1 break-words">
        <span className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <span>
            <span className="font-semibold text-[#2b302d]">
              {option.label[language]}
              {recommended && t.recommended}
            </span>
            <span className="ml-2 text-[11px] font-medium text-[#7d786e]">{option.level[language]}</span>
          </span>
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] ${
              isSelected
                ? 'bg-[#d6e7e2] text-[#195459]'
                : 'bg-[#efede6] text-[#757169]'
            }`}
          >
            {option.tone[language]}
          </span>
        </span>
        <span className="mt-1.5 block font-serif text-[15px] leading-7 text-[#343833]">
          {option.parts.map((part, index) => {
            if (part.kind === 'remove') {
              return (
                <del
                  key={`${part.kind}-${index}`}
                  className="mx-px rounded bg-[#f8ded9] px-0.5 text-[#9a4c40] decoration-[#b95c4d] decoration-1"
                >
                  {part.text}
                </del>
              );
            }

            if (part.kind === 'add') {
              return (
                <ins
                  key={`${part.kind}-${index}`}
                  className="mx-px rounded bg-[#dceee5] px-0.5 text-[#235d52] no-underline"
                >
                  {part.text}
                </ins>
              );
            }

            return <span key={`${part.kind}-${index}`}>{part.text}</span>;
          })}
        </span>
        <span className="mt-2.5 block border-t border-[#dfddd5] pt-2 text-xs leading-5 text-[#666b64]">
          <strong className="font-semibold text-[#48524d]">{t.changeNote}</strong>{option.note[language]}
        </span>
        {option.comment && (
          <span className="mt-1 block text-xs leading-5 text-[#666b64]">
            <strong className="font-semibold text-[#48524d]">{t.editingAdvice}</strong>{option.comment[language]}
          </span>
        )}
        {option.alert && (
          <span className="mt-2 flex gap-1.5 rounded-md bg-[#fff4dc] px-2 py-1.5 text-xs leading-5 text-[#805b22]">
            <ShieldCheck className="mt-0.5 size-3.5 shrink-0" />
            <span><strong className="font-semibold">{t.changeAlert}</strong>{option.alert[language]}</span>
          </span>
        )}
      </span>
    </Button>
  );
}

function KeepOriginalCard({
  selected,
  onSelect,
  language,
  current,
  recommended,
}: {
  selected: Choice | null;
  onSelect: (key: Choice) => void;
  language: Language;
  current: string;
  recommended: boolean;
}) {
  const isSelected = selected === 'K';
  const t = uiCopy[language];

  return (
    <Button
      variant="outline"
      onClick={() => onSelect('K')}
      className={`group h-auto w-full min-w-0 items-start justify-start whitespace-normal rounded-xl border px-4 py-3 text-left shadow-none transition-all ${
        isSelected
          ? 'border-[#1f5e62] bg-[#f1f7f5] ring-2 ring-[#1f5e62]/15'
          : 'border-[#d9d4c9] bg-[#fffefa] hover:border-[#a8bbb7] hover:bg-[#f8faf7]'
      }`}
    >
      <span
        className={`mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${
          isSelected
            ? 'border-[#1f5e62] bg-[#1f5e62] text-white'
            : 'border-[#c9c4b8] bg-white text-[#57544d] group-hover:border-[#6f8985]'
        }`}
      >
        {isSelected ? <Check className="size-3.5" /> : 'K'}
      </span>
      <span className="min-w-0 flex-1 break-words">
        <span className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <span className="font-semibold text-[#2b302d]">{t.keepOriginal}{recommended && t.recommended}</span>
          <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] ${isSelected ? 'bg-[#d6e7e2] text-[#195459]' : 'bg-[#efede6] text-[#757169]'}`}>
            {t.noChanges}
          </span>
        </span>
        <span className="mt-1.5 block font-serif text-[15px] leading-7 text-[#343833]">
          {current}
        </span>
      </span>
    </Button>
  );
}

export default function Home() {
  const [reviewOpen, setReviewOpen] = useState(true);
  const [selected, setSelected] = useState<Choice | null>(null);
  const [ideaText, setIdeaText] = useState('');
  const [saved, setSaved] = useState(false);
  const [language, setLanguage] = useState<Language>('en');
  const [sentenceIndex, setSentenceIndex] = useState(0);
  const [workingSentences, setWorkingSentences] = useState(() => reviewSentences.map((sentence) => sentence.context.current));
  const [acceptedCount, setAcceptedCount] = useState(8);
  const [revisedCount, setRevisedCount] = useState(4);
  const [lastSelection, setLastSelection] = useState<{ choice: Exclude<Choice, 'MORE'>; label?: LocalizedText } | null>(null);
  const t = uiCopy[language];
  const activeSentence = reviewSentences[sentenceIndex];
  const activeRecommendation = activeSentence.recommendation;
  const activeContext = {
    previous: sentenceIndex === 0 ? activeSentence.context.previous : workingSentences[sentenceIndex - 1],
    current: workingSentences[sentenceIndex],
    next: sentenceIndex === reviewSentences.length - 1 ? activeSentence.context.next : workingSentences[sentenceIndex + 1],
  };

  useEffect(() => {
    document.documentElement.lang = language === 'en' ? 'en' : 'zh-CN';
  }, [language]);

  function applySelection(choice: Exclude<Choice, 'MORE'>) {
    const chosenOption = choice === 'K' ? undefined : activeSentence.options.find((option) => option.key === choice);
    const appliedText = choice === 'K' ? activeContext.current : finalText(chosenOption!.parts);
    setWorkingSentences((current) => current.map((sentence, index) => (index === sentenceIndex ? appliedText : sentence)));
    setLastSelection({ choice, label: chosenOption?.label });
    setAcceptedCount((count) => count + 1);
    if (choice !== 'K') setRevisedCount((count) => count + 1);
    setSaved(true);
    setSelected(null);
    setIdeaText('');

    if (sentenceIndex < reviewSentences.length - 1) {
      setSentenceIndex((index) => index + 1);
      setReviewOpen(true);
      return;
    }

    setReviewOpen(false);
  }

  function openReview() {
    setSelected(null);
    setReviewOpen(true);
  }

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (
        !reviewOpen ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      const choice = event.key.toUpperCase();
      if (choice === '1') applySelection('A');
      if (choice === '2') applySelection('B');
      if (choice === '3') applySelection('C');
      if (choice === 'K') applySelection('K');
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [reviewOpen, sentenceIndex]);

  function confirmSelection() {
    if (selected !== 'MORE' || !ideaText.trim()) return;
    setSaved(true);
    setReviewOpen(false);
  }

  return (
    <main className="min-h-screen bg-[#f2f0e9] text-[#252a27]">
      <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[#dcd8ce] bg-[#f7f5ef]/90 px-5 backdrop-blur md:px-8">
        <div className="flex items-center gap-3">
          <div className="flex size-8 items-center justify-center rounded-lg bg-[#1f5e62] text-white shadow-sm">
            <PenLine className="size-4" />
          </div>
          <div>
            <p className="font-serif text-lg leading-none tracking-tight">余白</p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.13em] text-[#777269]">
              {t.productSubtitle}
            </p>
          </div>
        </div>

        <div className="hidden items-center gap-2 rounded-full border border-[#dad5ca] bg-[#fffefa] px-3 py-1.5 text-xs text-[#6f6b63] md:flex">
          <span className="size-1.5 rounded-full bg-[#4f8b75]" />
          {t.logSynced}
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-lg border border-[#dad5ca] bg-[#fffefa] p-0.5 text-[11px] font-semibold text-[#68645c]">
            <button
              type="button"
              onClick={() => setLanguage('zh')}
              aria-pressed={language === 'zh'}
              className={`rounded-md px-1.5 py-1 transition-colors ${language === 'zh' ? 'bg-[#dbe9e5] text-[#1f5657]' : 'hover:bg-[#f0ede6]'}`}
            >
              中文
            </button>
            <button
              type="button"
              onClick={() => setLanguage('en')}
              aria-pressed={language === 'en'}
              className={`rounded-md px-1.5 py-1 transition-colors ${language === 'en' ? 'bg-[#dbe9e5] text-[#1f5657]' : 'hover:bg-[#f0ede6]'}`}
            >
              EN
            </button>
          </div>
          <Button variant="ghost" size="sm" className="hidden text-[#565b54] sm:inline-flex">
            <CircleHelp />
            {t.help}
          </Button>
          <Button
            onClick={openReview}
            className="h-8 rounded-lg bg-[#1f5e62] px-3 text-xs hover:bg-[#174a4d]"
          >
            {t.reviewNext}
            <ChevronRight />
          </Button>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1500px] grid-cols-1 gap-5 px-5 py-5 lg:grid-cols-[220px_minmax(0,1fr)_260px] lg:px-8 lg:py-7">
        <aside className="hidden rounded-2xl border border-[#ded9cf] bg-[#faf8f3] p-4 lg:block">
          <div className="flex items-center gap-2 border-b border-[#e4dfd6] pb-4 text-sm font-semibold text-[#4a4e48]">
            <FileText className="size-4 text-[#5c7771]" />
            manuscript.tex
          </div>
          <nav className="mt-4" aria-label={t.paperStructure}>
            <p className="mb-2 px-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[#989389]">
              {t.revisionProgress}
            </p>
            <div className="space-y-1">
              {sections.map(({ label, count }) => {
                const active = label.en === 'Introduction';
                return (
                  <button
                    type="button"
                    key={label.en}
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm transition-colors ${
                      active
                        ? 'bg-[#dbe9e5] font-semibold text-[#1f5657]'
                        : 'text-[#69675f] hover:bg-[#f0ede6]'
                    }`}
                  >
                    <span>{label[language]}</span>
                    <span className="text-[10px] font-medium opacity-70">{count}</span>
                  </button>
                );
              })}
            </div>
          </nav>
          <div className="mt-7 border-t border-[#e4dfd6] pt-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#989389]">{t.session}</p>
            <div className="mt-3 flex items-center gap-2 text-xs text-[#77736b]">
              <RotateCcw className="size-3.5" />
              {t.elapsed}
            </div>
            <div className="mt-2 flex items-center gap-2 text-xs text-[#77736b]">
              <Undo2 className="size-3.5" />
              {t.undo}
            </div>
          </div>
        </aside>

        <section className="min-w-0 rounded-2xl border border-[#ded9cf] bg-[#fffefa] px-6 py-7 shadow-[0_10px_30px_rgba(54,48,39,0.045)] sm:px-10 sm:py-10">
          <div className="mx-auto max-w-3xl">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs font-medium text-[#6d817b]">
                <BookOpen className="size-3.5" />
                {activeSentence.chapter[language]}
              </div>
              <button type="button" className="text-[#8a867d] hover:text-[#3d4d49]" aria-label={t.sentenceActions}>
                <MoreHorizontal className="size-5" />
              </button>
            </div>
            <h1 className="mt-6 font-serif text-3xl leading-tight tracking-[-0.025em] text-[#282d29] sm:text-[38px]">
              Reconstructing clean signals from incomplete measurements
            </h1>
            <p className="mt-6 font-serif text-[17px] leading-8 text-[#4a4d48]">
              Recovering high-fidelity signals from partially observed data remains a central challenge in computational imaging. Existing approaches often require carefully tuned priors, which limits their transferability to new acquisition settings.
            </p>
            {workingSentences.map((sentence, index) => (
              <p
                key={`${index}-${sentence}`}
                className={index === sentenceIndex
                  ? 'mt-5 rounded-xl border-l-4 border-[#2f7470] bg-[#f1f7f4] px-5 py-4 font-serif text-[17px] leading-8 text-[#283a37] shadow-[inset_0_0_0_1px_rgba(47,116,112,0.08)]'
                  : 'mt-5 font-serif text-[17px] leading-8 text-[#4a4d48]'}
              >
                {sentence}
              </p>
            ))}
            <p className="mt-5 font-serif text-[17px] leading-8 text-[#4a4d48]">
              The resulting protocol isolates robustness from gains attributable solely to in-distribution tuning.
            </p>

            <div className="mt-9 flex flex-wrap items-center justify-between gap-3 border-t border-[#e9e5dc] pt-5">
              <div className="flex items-center gap-2 text-xs text-[#77736a]">
                <Sparkles className="size-3.5 text-[#a67f43]" />
                {t.waitingDecision}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={openReview}
                className="border-[#c8d9d4] bg-[#f8fbfa] text-[#245e60] hover:bg-[#ebf4f1]"
              >
                {t.openOptions}
                <ChevronRight />
              </Button>
            </div>
          </div>
        </section>

        <aside className="space-y-4">
          <section className="rounded-2xl border border-[#ded9cf] bg-[#faf8f3] p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-[#414741]">{t.revisionProgress}</p>
              <span className="text-xs tabular-nums text-[#6e796f]">{activeSentence.sentenceId} / 86</span>
            </div>
            <Progress value={(Number(activeSentence.sentenceId) / 86) * 100} className="mt-4 gap-0 [&_[data-slot=progress-track]]:h-2 [&_[data-slot=progress-track]]:bg-[#e7e4dc] [&_[data-slot=progress-indicator]]:bg-[#39766d]" />
            <div className="mt-3 flex justify-between text-[11px] text-[#8a857c]">
              <span>{t.accepted(acceptedCount)}</span>
              <span>{t.revised(revisedCount)}</span>
            </div>
          </section>

          <section className="rounded-2xl border border-[#ded9cf] bg-[#faf8f3] p-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-semibold text-[#414741]">{t.preferenceProfile}</p>
              <span className="rounded-full bg-[#e3eeea] px-2 py-0.5 text-[10px] font-semibold text-[#27615e]">{t.learning}</span>
            </div>
            <p className="mt-1 text-xs leading-5 text-[#7a766d]">{t.profileDescription}</p>
            <div className="mt-4 space-y-3">
              {preferenceMemories.map((memory) => (
                <div key={memory.label.en} className="border-l-2 border-[#a8c9bf] pl-3">
                  <p className="text-xs font-semibold text-[#3f5953]">{memory.label[language]}</p>
                  <p className="mt-0.5 text-xs leading-5 text-[#77736a]">{memory.detail[language]}</p>
                </div>
              ))}
            </div>
          </section>

          {saved && (
            <section className="rounded-2xl border border-[#bdd8ce] bg-[#edf7f2] p-4 text-sm text-[#245e53]">
              <div className="flex items-center gap-2 font-semibold">
                <Check className="size-4" />
                {selected === 'MORE' ? t.ideaRecorded : t.revisionRecorded}
              </div>
              <p className="mt-1.5 text-xs leading-5 text-[#4c7168]">
                {selected === 'MORE'
                  ? t.regenerateCandidates
                  : lastSelection?.choice === 'K'
                  ? t.keptOriginal
                  : t.appliedRewrite(lastSelection?.label?.[language] ?? '')}
              </p>
            </section>
          )}
        </aside>
      </div>

      <Dialog open={reviewOpen} onOpenChange={setReviewOpen}>
        <DialogContent
          showCloseButton={false}
          className="max-h-[calc(100dvh-1rem)] w-[calc(100%-1.5rem)] max-w-[760px] gap-0 overflow-x-hidden overflow-y-auto rounded-2xl border border-[#d7d1c6] bg-[#fffefa] p-0 shadow-[0_24px_90px_rgba(36,43,39,0.22)] sm:max-w-[760px]"
        >
          <DialogHeader className="border-b border-[#e5e0d6] px-5 py-4 sm:px-7">
            <div className="flex items-center justify-between gap-4">
              <span className="rounded-full bg-[#e3eeea] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.11em] text-[#27615e]">
                {t.sentenceCounter(activeSentence.sentenceId, 86)}
              </span>
              <span className="text-xs text-[#8a867c]">{activeSentence.chapter[language]}</span>
            </div>
          </DialogHeader>

          <div className="px-5 py-5 sm:px-7">
            <div className="rounded-xl border border-[#e4ded3] bg-[#f6f3ec] p-4">
              <div className="mb-2 flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.11em] text-[#908a7f]">
                <span>{t.contextAndOriginal}</span>
                <span>{t.contextRange}</span>
              </div>
              <div className="space-y-2 font-serif text-[15px] leading-7 text-[#54564f]">
                <p><span className="mr-2 font-sans text-[10px] font-semibold tracking-[0.08em] text-[#908a7f]">{t.previousSentence}</span>{activeContext.previous}</p>
                <p className="font-bold text-[#2f3430]"><span className="mr-2 font-sans text-[10px] font-semibold tracking-[0.08em] text-[#46635c]">{t.currentSentence}</span>{activeContext.current}</p>
                <p><span className="mr-2 font-sans text-[10px] font-semibold tracking-[0.08em] text-[#908a7f]">{t.nextSentence}</span>{activeContext.next}</p>
              </div>
              {activeSentence.editorialComment && (
                <div className="mt-3 flex gap-2 border-t border-[#e1ddd3] pt-3 text-xs leading-5 text-[#59665f]">
                  <MessageSquareText className="mt-0.5 size-3.5 shrink-0 text-[#42736b]" />
                  <p><strong className="font-semibold text-[#365f58]">{t.editingComment}</strong>{activeSentence.editorialComment[language]}</p>
                </div>
              )}
            </div>

            <div className="mt-5 flex items-center justify-between gap-3">
              <p className="text-sm font-semibold text-[#3d433e]">{t.chooseVersion}</p>
              <div className="hidden items-center gap-1.5 text-[11px] text-[#89857c] sm:flex">
                <Keyboard className="size-3.5" />
                {t.shortcutHint}
              </div>
            </div>
            <div className="mt-3 space-y-2.5">
              {activeSentence.options.map((option) => (
                <OptionCard key={option.key} option={option} selected={selected} onSelect={applySelection} language={language} recommended={activeRecommendation?.option === option.key} />
              ))}
              <KeepOriginalCard selected={selected} onSelect={applySelection} language={language} current={activeContext.current} recommended={activeRecommendation?.option === 'K'} />
            </div>

            {activeRecommendation && (
              <section className="mt-2.5 rounded-xl border border-[#e4d4ab] bg-[#fff9e9] p-4" aria-label={t.recommendationReasons}>
                <div className="flex items-center gap-2 text-sm font-semibold text-[#75551d]">
                  <Lightbulb className="size-4" />
                  {t.recommendationTitle} {activeRecommendation.option} · {activeRecommendation.label[language]}
                </div>
                <div className="mt-2 text-xs font-semibold text-[#75551d]">{t.recommendationReasons}</div>
                <ul className="mt-1 space-y-1.5 text-xs leading-5 text-[#725f39]">
                  {activeRecommendation.reasons[language].map((reason) => <li key={reason}>• {reason}</li>)}
                </ul>
                {activeRecommendation.alternatives.length > 0 && (
                  <div className="mt-3 border-t border-[#ebdfc1] pt-3">
                    <p className="text-xs font-semibold text-[#75551d]">{t.alternativeCautions}</p>
                    <ul className="mt-1 space-y-1.5 text-xs leading-5 text-[#725f39]">
                      {activeRecommendation.alternatives.map((alternative) => (
                        <li key={alternative.option}>• {alternative.option}: {alternative.note[language]}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>
            )}

            <div
              className={`mt-2.5 rounded-xl border p-4 transition-all ${
                selected === 'MORE'
                  ? 'border-[#1f5e62] bg-[#f1f7f5] ring-2 ring-[#1f5e62]/15'
                  : 'border-[#d9d4c9] bg-[#fffefa] focus-within:border-[#71928b] focus-within:bg-[#f8faf7]'
              }`}
            >
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span
                  className={`flex size-6 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${
                    selected === 'MORE'
                      ? 'border-[#1f5e62] bg-[#1f5e62] text-white'
                      : 'border-[#c9c4b8] bg-white text-[#57544d]'
                  }`}
                >
                  {selected === 'MORE' ? <Check className="size-3.5" /> : <PenLine className="size-3.5" />}
                </span>
                <label htmlFor="more-ideas" className="text-sm font-semibold text-[#2b302d]">
                  {t.moreIdeas}
                </label>
                <span className="text-xs text-[#77736a]">{t.moreDescription}</span>
              </div>
              <Textarea
                id="more-ideas"
                value={ideaText}
                onFocus={() => setSelected('MORE')}
                onChange={(event) => {
                  setIdeaText(event.target.value);
                  setSelected('MORE');
                }}
                placeholder={t.morePlaceholder}
                className="mt-3 min-h-20 resize-y border-[#d5d1c7] bg-white text-[15px] leading-6 text-[#343833] placeholder:text-sm placeholder:text-[#9a958b] focus-visible:border-[#1f5e62] focus-visible:ring-[#1f5e62]/15"
              />
            </div>

          </div>

          <div className="flex flex-col gap-2 border-t border-[#e5e0d6] bg-[#faf8f3] px-5 py-4 sm:flex-row sm:items-center sm:justify-end sm:px-7">
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setReviewOpen(false)} className="bg-white">
                {t.decideLater}
              </Button>
              {selected === 'MORE' && (
                <Button
                  onClick={confirmSelection}
                  size="sm"
                  disabled={!ideaText.trim()}
                  className="bg-[#1f5e62] px-4 hover:bg-[#174a4d]"
                >
                  {t.confirmSelection}
                  <Check />
                </Button>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </main>
  );
}

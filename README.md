# codex-hardworking-paper-writer

A **Codex skill** for interactive, sentence-by-sentence academic paper revision — strips AI writing tells while preserving the author's own voice.

> 这是为 **OpenAI Codex** 移植的版本：逐句改论文，去 AI 味、保留作者本人的文风，每一句都由作者拍板。功能与 Claude Code 版（[claude-code-paper-writer](https://github.com/jxzhang97/claude-code-paper-writer)）对齐。

## 出处与许可

改编自 [caidish/cAI-tools](https://github.com/caidish/cAI-tools) 中的 `plugins/science-skill/skills/hardworking-paper-writer`，经 Claude Code 版微调后移植至 Codex（2026-07-14）。**原仓库未附开源许可证，上游内容的权利归原作者**。本仓库为其修改版，基于 GitHub 公开仓库可查看、可 fork 的平台惯例公开分享；若原作者提出异议，将立即转回私有或下架。因上游未授权，本仓库整体不附加开源许可证（`references/register-calibration.md` 除外——其内容蒸馏自 Apache-2.0 许可的 nature-skills，文内已注明来源）。

## 与 Claude Code 版的差异（Codex 适配点）

1. **选择交互支持弹窗与文本兜底**。安装仓库附带的 Paper Revision Popup 后，逐句候选会在交互弹窗中呈现，选择会自动唤醒下一句；未安装时，自动回退为正文中的原句 + A/B/C 三档完整句 diff + 回复速查。两种模式都坚持“给出选项即结束回合，绝不替作者选、绝不批量先改后问”。
2. **frontmatter 精简**：只保留 `name`/`description`（Codex 不认 Claude 的 `allowed-tools`/`argument-hint`/`$ARGUMENTS`）；论文路径从调用消息里取，没有就先问。
3. **新增 `agents/openai.yaml`**：提供桌面端的显示名、简介和默认提示词。
4. **diff 标记渲染自检**：首次展示选项时确认 ~~删除线~~/**加粗** 是否正常显示，不行就切换为 `[-删-]`/`{+增+}` 标记并记入 style-profile。
5. **新增 undo**：回复 `undo S012` 可把某句恢复原文重新审。
6. **本地化到 Codex 生态**：PDF 抽取指向 Codex 自带的 `pdf` skill；开头注明沙盒需要对论文所在目录的写权限（workspace-write / trusted）。
7. 去掉了对 stop-slop 插件（Claude 插件生态）的引用，九条原则自足。

其余与 Claude Code 版一致：三档改写光谱、口味学习、段落检查点、断点续改、开场节奏+校准提问、完成后自动编译 PDF（latexmk / pandoc，先编译原稿作对照、最多调试两轮），以及五项健壮性升级（2026-07-17 两版同步）：resume 前校验源文件 SHA-256、Phase 0 检测 `\input{}`/`\include{}`、意义保护清单补全（极性/因果方向/量词/单位）、Keep original 完整句展示、日志 Pending decision 小节——逐句循环零新增开销，仅每会话 1–2 次 `shasum` + 1 次 grep。另有六项编辑学增强（2026-07-25 两版同步，源自 Yuan1z0825/nature-skills 对比筛选）：句子职责标签、术语账本（防同义变体漂移）、hedge 位置与动词-证据梯、中式英语干扰透镜、过度声明监察、实测措辞校准参考（`references/register-calibration.md`）。

## 回复速查表（改稿时用）

| 你回复 | 效果 |
|---|---|
| `A` / `B` / `C`（或 1/2/3） | 选用该档改写 |
| `K` 或 `keep` | 保留原句 |
| 直接写一个完整句子 | 视为你的定稿，原样采用 |
| 其他任何文字（如"短一点"） | 视为修改指示，同一句重出三版 |
| `undo S012` | 恢复某句原文，重新待审 |
| `pause` / 暂停 | 停在当前进度（日志支持无缝续改） |

## 安装

```bash
git clone git@github.com:jxzhang97/codex-hardworking-paper-writer.git
ln -s "$(pwd)/codex-hardworking-paper-writer" ~/.codex/skills/hardworking-paper-writer
```

若 Codex 的 skill 列表不显示软链接目录，改用实体复制：

```bash
rm ~/.codex/skills/hardworking-paper-writer
cp -R codex-hardworking-paper-writer ~/.codex/skills/hardworking-paper-writer
```

## 用法

在 Codex 中选择 **Hardworking Paper Writer** skill，或直接说：

```
用 hardworking-paper-writer 改我的论文 path/to/paper.tex
```

支持 `.tex` / `.md` / `.txt`。运行时会在论文旁建立 `<paper-stem>-revision/` 工作区：`original/`（备份，永不修改）、`working/`（实际编辑的副本）、`revision-log.md`（逐句日志，支持断点续改）、`style-profile.md`（文风档案，越改越懂你）。

## 可选：交互式修订弹窗

仓库包含 `paper-review-ui` 插件。它在作者选定 A/B/C/K 后向当前任务提交续写请求；若桌面端未及时打开下一句，弹窗会保留选择并提供重试和复制续写指令的兜底操作。

在仓库根目录执行：

```bash
codex plugin marketplace add "$(pwd)"
codex plugin add paper-review-ui@codex-hardworking-paper-writer
```

重新打开一个 Codex 任务后，Hardworking Paper Writer 会在该插件可用时自动采用弹窗模式。

## 文件结构

```
SKILL.md                            # 主流程与去 slop 原则（Codex 版）
agents/openai.yaml                  # Codex 桌面端元数据
references/templates.md             # revision-log / style-profile 模板
references/segmentation.md          # LaTeX/Markdown 分句规则
references/preference-learning.md   # 如何从作者的选择中学习口味
plugins/paper-review-ui/            # 可选的交互式修订弹窗插件
```

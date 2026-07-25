# Workspace file templates

Seed these two files in Phase 0. Keep them plain Markdown so the author can read them directly.

## revision-log.md

```markdown
# Revision log — <paper title or filename>

- Source: <path to original>
- Source SHA-256: <shasum -a 256 of the source at workspace creation — checked again on every resume>
- Started: <date>
- Total prose sentences: <N>   (fill in after segmentation)
- Last reviewed: <sentence id, or "none yet">

## Sentence map

| ID   | Section | Status   |
|------|---------|----------|
| S001 | Abstract | kept    |
| S002 | Abstract | edited  |
| S003 | Abstract | pending |

Status values: pending · kept (original unchanged) · edited (rewritten) · merged into SXXX (absorbed by a neighbor's rewrite).

## Structure notes

_Filled during the Phase 1 whole-paper read, updated as you go. This is the supra-sentence view the sentence loop can't give you._

### Paragraph map
| Paragraph | Topic sentence (id / "buried" / "missing") | Flow into next |
|-----------|--------------------------------------------|----------------|
| Intro ¶1  | S004                                        | ok             |
| Intro ¶2  | buried (claim in S011, not S009)            | weak — no link |

### Term ledger (catch use-before-define and synonym drift)
| Term / symbol / acronym | Canonical form | Defined at | First used at | Issue |
|---|---|---|---|---|
| SNR | signal-to-noise ratio (SNR) | S031 | S012 | used before defined |
| $\gamma$ | $\gamma$ | S020 | S020 | ok |
| the model / our framework / the pipeline | the model | S008 | — | synonym drift — unify |

## Pending decision

_The choice currently awaiting the author — sentence id and the staged options. Refreshed in the same write as each Decisions entry (never a separate pass); `None.` when nothing is pending._

## Decisions

### S002 — edited (Medium)
- Original: It is important to note that the results were significantly improved.
- Final:    The results improved by 23%.
- Fixes:    cut filler opener; replaced vague "significantly" with the number.

### S001 — kept
- Original: We study the dynamics of driven quantum dots.
- Final:    (unchanged — already clean and in voice)
```

Append a new `###` block per sentence as you go, newest at the top or in order — just stay consistent. The sentence map's Status column is the quick at-a-glance record of what's been reviewed; the Decisions blocks are the detail.

## style-profile.md

```markdown
# Style profile — <author / paper>

_Initial read (before any choices), then updated as the author selects._

## Voice
- Sentence length: <e.g. medium, ~22 words, low variance>
- Person/voice: <e.g. "we", active where the field allows>
- Register: <e.g. formal physics letter>
- Field conventions: <e.g. passive in Methods is fine; hedge claims>

## Punctuation
- Em-dashes: <uses / avoids>
- Semicolons, parentheticals: <...>

## Vocabulary
- Keep-list (do not change): <field terms, pet phrases>
- Kill-list (author cuts these): <...>

## Edit aggressiveness
- Observed preference: <Light / Medium / Bold>, updated as choices come in.

## Session settings
- Pacing: <every sentence / flag-only (clean sentences auto-kept)>
- Calibration: <target venue/reader; off-limits sections; initial aggressiveness>
- L1 / interference lens: <author's first language if not English — switches on the L2 lens; else off>
- Diff markers: <~~strike~~/**bold** render fine, or switched to [-del-]/{+add+}>

## Notes
- <anything the author says about how they want to be edited>
```

Treat the initial read as a hypothesis. Overwrite it with evidence as the author makes real choices — what they actually pick beats what you guessed from the prose.

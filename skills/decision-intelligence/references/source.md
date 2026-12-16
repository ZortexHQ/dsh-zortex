# Source and deliberate adaptations

This suite is an original operational adaptation of L. Y. Pratt and N. E. Malcolm, *The Decision Intelligence Handbook: Practical Steps for Evidence-Based Decisions in a Complex World*, first edition, O'Reilly Media, June 2023, ISBN 978-1-098-13965-0. [Publisher's book page](https://www.oreilly.com/library/view/the-decision-intelligence/9781098139643/).

The author's method organizes work into decision requirements, modeling, reasoning, action monitoring, and review. This suite routes by the user's current problem instead of making every task traverse the entire sequence.

| Skill | Principal book source | Operational adaptation |
| --- | --- | --- |
| `decision-intelligence` | Chapters 1–2; Appendix | Route by task need; bypass straightforward tasks; distinguish evidence, simulation, execution, and outcome |
| `frame-decision` | Chapter 2: Decision Verification and Decision Framing | Reuse conversation context; resolve only material uncertainty; do not require a worksheet or repeated approval |
| `map-outcomes` | Chapter 3: Decision Design, why/how chains, “Causal-ish” | Mark the basis of important links; keep plausible relationships separate from evidence of intervention effects |
| `gather-decision-evidence` | Chapter 4: Decision Asset Investigation; Chapter 6: Provenance | Check connector coverage, identity, time, units, conflicting records, and task-scoped data use |
| `compare-options` | Chapters 5–6: Simulation and Assessment | Use the smallest adequate comparison; test assumptions and model cases; avoid fabricated precision |
| `monitor-decision` | Chapter 7: Decision Monitoring | Tie review conditions to a real decision; distinguish an authored plan from an activated scheduler |
| `review-decision` | Chapter 8: Artifact Retention and Retrospective | Separate goal attainment, forecast accuracy, and causal improvement; retain contextual evidence in the existing owner |

## What this implementation does not assume

The book supplies a useful practitioner workflow, not a complete causal-inference or optimization method. Its models may contain associations and informal hypotheses. We therefore require the agent to distinguish those from supported mechanisms before treating an intervention effect as known.

The book's low-fidelity simulation examples can help people articulate assumptions. Here, invented formulas or illustrative numbers cannot serve as evidence that a real action will work. A simulation must disclose its assumptions; important relationships and omitted costs still need assessment. Sensitivity analysis identifies what changes the model's answer, not whether the model is true.

The book discusses monitoring ranges but leaves their rigorous calculation largely open. Here, thresholds must name their basis. A judgment-based review condition is permitted when useful and clearly labeled; it must not be presented as an empirically validated guarantee.

The book's retrospective materials mix comparisons to objectives with comparisons to predictions and include inconsistent overall scoring scales. This suite keeps those comparisons separate and omits a universal numerical quality score. Observed outcomes for the chosen action do not reveal the outcomes of alternatives that were never taken.

The book also contains an incorrect binary accuracy description. This suite does not import its formula. Any statistical assessment must use the relevant domain method and a meaningful reference set rather than borrowing an unverified calculation.

The book's 2023 remarks about language models do not define the capabilities of a current installed agent. Read actual tool metadata, host rules, and product documentation. The book does not authorize external actions, install a background worker, or prove that these skills improve user retention. That requires observation through real tasks and suitable evaluation.

Full source material and the analytical reading remain in their original reading collection. Public skill files contain only the reusable procedure, bibliographical attribution, and these adaptations.

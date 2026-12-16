---
name: compare-options
description: Compare feasible options under uncertainty and determine what would change the recommendation. Use for meaningful tradeoffs, consequential recommendations, sensitivity checks, or calculations and simulations that can improve a choice. Skip numerical scoring when preferences or effect estimates lack a defensible basis.
---

# Compare options under uncertainty

Use the framed goal, constraints, and evidence already available. Compare the serious options against the real baseline. Separate feasibility from preference: an option that violates a hard constraint is not rescued by a high score elsewhere.

1. Choose the smallest adequate method: direct comparison, arithmetic, a table of scenarios, or an executable model. Use code when it improves reliability or reveals a consequential interaction. Do not create a simulator merely to make the analysis appear rigorous.
2. State consequential inputs, their source, units, scope, and uncertainty. Derive ranges from evidence or explicit assumptions; label illustrative ranges as illustrations. Do not invent precise probabilities, effect sizes, or preference weights. Use qualitative or conditional comparisons when the evidence supports only those.
3. Include meaningful costs, delays, dependencies, failure cases, and the cost of waiting. For multiple user goals, show tradeoffs explicitly. Use an aggregate utility score only when its weights and interpretation have a defensible basis in the user's preferences.
4. Vary the assumptions that could flip the choice or cross a hard constraint. Check relevant combinations as well as individual changes when interactions matter. Locate a practical threshold or explain why it cannot be estimated.
5. Check the model against simple cases, units, bounds, and plausible counterexamples. If using code, run it and inspect the outputs. An arbitrary stub may help elicit assumptions; it cannot validate a real-world recommendation. A polished chart and many simulated runs cannot compensate for unsupported causal links.
6. Prefer a choice that performs acceptably across plausible conditions when a fragile optimum depends on uncertain inputs. If the available options remain materially indistinguishable, say so. Recommend the most useful next observation or a reversible, authorized probe when it can resolve the uncertainty.

Stop when further refinement is unlikely to change the recommendation enough to justify its cost or delay. Distinguish a simulated result from a real observation and a conditional recommendation from established superiority.

## Output and stopping point

Lead with the recommendation and the reason it fits the user's priorities. Include the decisive tradeoff, the uncertainty that matters, and what would change the choice. Complete authorized execution through the domain skill. Use [monitor-decision](../monitor-decision/SKILL.md) only if changing conditions warrant a later review.

Source: Pratt and Malcolm, *The Decision Intelligence Handbook* (2023), Chapters 5–6, especially iterative simulation, sensitivity, uncertainty, baseline, and timing. Numerical and causal safeguards are deliberate adaptations; see [source notes](../decision-intelligence/references/source.md).

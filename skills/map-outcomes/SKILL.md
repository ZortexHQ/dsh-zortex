---
name: map-outcomes
description: Trace how candidate actions could produce the user's desired result. Use when consequences are indirect, several connected systems interact, a proxy metric may distort the goal, or a recommendation depends on an uncertain causal link. Skip simple lookups and directly determined choices.
---

# Map actions to outcomes

Start with the decision and user-valued outcome. Sketch the smallest explanation of how each serious option could produce that outcome. Plain prose or a compact table is usually enough; draw a diagram only if it makes the relationship easier to inspect.

1. Separate **controllable choices**, **intermediate consequences**, **external conditions**, and **final outcomes**. Their role depends on the decision boundary. Another team's action may be an external condition for this user.
2. Trace both directions: ask what the proposed action changes, and why that change matters to the user's result. Stop at the user's actual goal. Do not substitute usage, response count, hours worked, a completion checkbox, or any convenient metric for that goal.
3. Label important links by their basis: direct accounting or definition; supported causal mechanism; observational association; or untested hypothesis. A plausible arrow, expert opinion, or correlation does not establish what an intervention will cause.
4. Check plausible alternatives: another cause, reverse causation, selection effects, missing costs, capacity limits, delays, dependencies, and unintended consequences. Inspect only those that could affect the choice. Preserve competing explanations when evidence does not resolve them.
5. Map the most consequential uncertainty to a source or a test. Do not explore every branch or build an exhaustive model because data is available.

For a timed or repeated process, keep periods explicit. A feedback loop needs an ordering or time-step model before it can become an executable simulation. A task sequence is an execution plan, not evidence of a causal relationship.

## Output and stopping point

Retain the short action-to-outcome explanation and the assumptions that could change the recommendation. If a key link is merely associated, avoid presenting its effect as established. Use [gather-decision-evidence](../gather-decision-evidence/SKILL.md) to investigate it, or [compare-options](../compare-options/SKILL.md) to show how the choice varies across plausible interpretations. An unresolved link can justify a reversible probe rather than a confident intervention.

Source: Pratt and Malcolm, *The Decision Intelligence Handbook* (2023), Chapter 3, “Decision Elements,” “Why chain,” and “Causal-ish.” Explicit evidence labels and counterfactual caution strengthen the book's informal modeling approach; see [source notes](../decision-intelligence/references/source.md).

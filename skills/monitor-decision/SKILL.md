---
name: monitor-decision
description: Check whether an existing decision still fits changing circumstances. Use when a plan is in progress, a user requests ongoing monitoring, a material assumption changes, or an agreed review condition is reached. Distinguish designing a monitoring plan from activating a scheduled task or account action.
---

# Monitor what could change the decision

Recover the actual choice, what was executed, the intended outcome, and the assumptions that justified it. Do not infer execution from a recommendation, draft, or queued operation. Use the installed domain tool's result or readback to establish state.

1. Select the few observations most likely to change the next action: a sensitive external condition, a leading intermediate result, or the outcome itself. Keep signals tied to a decision. Do not construct a universal dashboard or add metrics merely because they are available.
2. Define a review condition with its reason and time horizon. Prefer a user constraint, empirical limit, or tested sensitivity threshold. If a threshold is a judgment, label it and explain the consequence it represents; do not present it as statistically validated.
3. Keep the measurement source, freshness expectation, next check, and monitoring owner clear. Missing or stale readings mean unknown. Decide whether a forecast change, an actual observation, or repeated deviations should trigger reconsideration.
4. At a review, compare the new evidence with the original assumptions. Trace the affected dependency without treating the diagram as causal proof. Reframe if the goal or constraints changed; otherwise rerun only the relevant part of [compare-options](../compare-options/SKILL.md).
5. Treat completed irreversible actions as part of the current state. Compare the remaining choices, including adjustment or stopping, rather than pretending the original options remain fully reversible.

If the user requests later or recurring checks, use the available scheduling capability and its actual contract. Verify the created task and schedule before saying monitoring is active. If no persistent runner is available, provide the useful review condition and state that automatic monitoring has not been activated. Do not imply that a Markdown instruction runs in the background.

## Output and stopping point

Return the current state, any material deviation, and the justified next action. Continue within existing authorization; a changed signal alone does not authorize a new external effect. Stop at the requested monitoring scope or when the decision has ended, and use [review-decision](../review-decision/SKILL.md) when results support learning.

Source: Pratt and Malcolm, *The Decision Intelligence Handbook* (2023), Chapter 7, especially “What to Monitor” and “When Do You Need to Revisit Your Decision?” Activation and stale-data handling are agent adaptations; see [source notes](../decision-intelligence/references/source.md).

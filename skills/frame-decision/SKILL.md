---
name: frame-decision
description: Clarify an actionable decision before spending effort on data or code. Use when a request has competing interpretations, unclear success, conflicting constraints, a proposed metric that may be a proxy, or uncertainty about who can choose and act. Skip when the user has already specified a clear authorized task.
---

# Frame the decision

Recover the user's goal and prior decisions from the current conversation and relevant task context. Express the decision in ordinary language: what can be chosen now, for whom, toward which result, and by when. Reuse supplied constraints; do not make the user complete a form.

1. Separate the **deliverable** the agent must produce from the **outcome** the user wants. A comparison table is a deliverable; arriving on time within budget is an outcome. Preserve qualitative goals such as comfort or trust when the user values them.
2. Identify feasible options and the existing baseline. Include leaving the current arrangement in place when it is a real option. Treat the baseline, doing nothing, and delaying as different choices when their consequences differ.
3. Identify hard constraints, relevant tradeoffs, time horizon, and which facts could change the choice. Distinguish the user's stated preferences from your assumptions. Do not invent utility weights or measurable targets merely to make a score.
4. Check control and authority. Distinguish actions available to the user from external conditions and actions owned by someone else. Determine whether the request authorizes advice, preparation, or execution; follow the installed host and domain rules.
5. Ask a focused question only if missing information materially prevents useful progress. Otherwise proceed using the available context, make a consequential assumption explicit, and keep it easy to revise.

If the answer follows directly from one reliable fact or an already-specified action, stop framing and complete it. If indirect consequences matter, read [map-outcomes](../map-outcomes/SKILL.md). If the frame is clear and only facts are missing, read [gather-decision-evidence](../gather-decision-evidence/SKILL.md).

## Output and stopping point

Keep a compact internal frame: decision, desired result, options, constraints, authority, and unresolved uncertainty. Surface only what the user needs to assess the recommendation. Do not require sign-off on a restatement of a task the user already authorized.

Source: Pratt and Malcolm, *The Decision Intelligence Handbook* (O'Reilly, 2023), Chapter 2, “Decision Verification” and “Decision Framing.” The lightweight framing and no-form default are agent adaptations; see the suite's [source notes](../decision-intelligence/references/source.md).

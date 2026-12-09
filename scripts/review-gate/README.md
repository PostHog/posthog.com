# Review gate

Review gate decides which pull requests need a review from the website team. Most pull requests merge as they do today. A pull request that needs the team gets a "Review gate" status that waits for an approval, and the team gets a review request.

This is the GitHub Actions version of [PostHog/review-gate](https://github.com/PostHog/review-gate), which runs as a GitHub App. The policy, the classifier, and the evaluation are the same code.

## How it works

1. [`.github/approvals.yml`](../../.github/approvals.yml) has rules. Each rule matches changed paths and says how many approvals it needs, and from whom. When more than one rule matches, every one of them applies.
2. A rule can have overrides. `pr/from_fork` matches a pull request from a fork. `repo/website_review = escalate` asks the classifier in [`.github/classifiers/website_review/`](../../.github/classifiers/website_review/) if the change needs the website team. The first override that matches sets the rule's verdict.
3. The classifier sends only the changed files and their patches to the PostHog AI gateway. It never sends the title, the description, or comments. It never reads a pull request from a fork, so fork code changes always need the team.
4. If the classifier fails, the rule keeps its own verdict, so a gateway outage does not block pull requests.
5. The author fills a seat if they are on the list. Bots fill no seats.

`mode: observe` makes the check neutral, so it shows what would happen but blocks nothing. `mode: enforce` makes it pass or wait for approvals, and requests reviews.

## Workflows

- [`review-gate.yml`](../../.github/workflows/review-gate.yml) runs on `pull_request_target` and checks out the default branch only. It never runs pull request code. It reads the policy from the default branch, so a pull request cannot change the rules that apply to it. It uses the `review-gate` environment, which holds `AI_GATEWAY_API_KEY` and only allows the default branch.
- The result is a commit status named "Review gate", which is the name to require in a ruleset. It links to a "Review gate details" check that has the full reasons. GitHub can show a check run that the Actions token makes as "Expected" forever, so the ruleset must require the status, not the check.
- Run the workflow by hand (`workflow_dispatch`) to evaluate every open pull request.
- [`review-gate-trigger.yml`](../../.github/workflows/review-gate-trigger.yml) runs when someone submits or dismisses a review. It does nothing itself. When GitHub requests it, `review-gate.yml` starts through `workflow_run`. This also works for reviews on forks, even when the trigger itself waits for approval to run.

## Switch on and off

In `observe` mode the status always passes. To start enforcing:

1. Set `mode: enforce` in the policy and merge it.
2. Wait for the runs that started in `observe` mode to finish. Then run the workflow by hand and wait for it to succeed, so that every open pull request gets a status from the new mode.
3. Add a ruleset that requires the "Review gate" status.

To stop, remove the ruleset requirement first. Without a policy file the workflow posts no status, so a required status would wait forever.

## Limits of the Actions version

- The Actions token cannot read team membership or request reviews from a team. List people by GitHub login in the policy.
- Any workflow can post a status named "Review gate", so it is a process guardrail, not a security boundary.

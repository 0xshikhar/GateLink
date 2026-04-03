# Demo Plan

## Demo Goal

Show that an agent is no longer all-or-nothing.
The judge should see a human define policy, an agent obey it, and a blocked action explained clearly.

## Demo Script

### Scene 1: Create a policy

Show the human creating a policy like:

- max 200 USDC per transaction
- 500 USDC daily cap
- only Uniswap and Aave
- only swap and lend actions
- active for 30 days

### Scene 2: Approve an allowed action

Ask the agent to perform a valid swap inside the policy bounds.

Show:

- `delegation-check` approves
- execution continues
- audit log records the action

### Scene 3: Block an invalid action

Ask the agent to exceed the daily cap or target a forbidden protocol.

Show:

- `delegation-check` denies
- the agent explains the exact reason
- no execution occurs

### Scene 4: Inspect audit history

Open the dashboard or MCP view and show:

- policy state
- spend used
- blocked action reason
- recent history

### Scene 5: Revoke policy

Revoke the policy and show the agent is now blocked from all actions.

## Recording Notes

- Keep the flow under 3 minutes if possible
- Make the policy terms visible on screen
- Make the allow/deny distinction obvious
- Do not spend time narrating infrastructure details in the video

## Submission Assets

- GitHub repo link
- README with architecture and deployment address
- short demo video link
- X post link with project summary


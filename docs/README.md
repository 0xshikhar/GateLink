# Agent Delegation Registry Docs

This folder is the source of truth for the X Layer hackathon project before implementation starts.

## Docs Map

- [Project Brief](./info.md) - problem statement, positioning, and initial concept
- [Hackathon Notes](./hack.md) - requirements, prize categories, and submission constraints
- [Open Questions](./doubts.md) - unresolved decisions and risks
- [Architecture](./architecture.md) - system boundaries, services, and data flow
- [Contract Spec](./contract-spec.md) - onchain policy model and contract interfaces
- [Skill Integration](./skill-integration.md) - Onchain OS and MCP integration plan
- [API Spec](./api-spec.md) - server endpoints for policy management and audit reads
- [Roadmap](./roadmap.md) - implementation phases and delivery order
- [Demo Plan](./demo-plan.md) - the exact user journey to record for submission
- [README Outline](./readme-outline.md) - final submission README structure

## Build Rule

Implementations should follow these docs in order:

1. Deploy the onchain policy registry contract.
2. Wire the policy check into an Onchain OS skill.
3. Add the MCP surface for human and agent access.
4. Build the minimal dashboard and audit view.
5. Finish with deployment, verification, and the demo script.

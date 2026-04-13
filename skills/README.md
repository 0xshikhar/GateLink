# Onchain OS Skills

This folder contains the project-specific Onchain OS skills for Agent Delegation Registry.

## Skills

- `delegation-check` - policy pre-flight validation before execution
- `delegation-manage` - natural-language policy management and lifecycle changes
- `onchain-os-bundle` - packageable bundle for the Onchain OS workflow

## Integration Rule

The skill layer must always consult the registry contract before any execution tool runs.
`PolicyGate.sol` is the onchain enforcement wrapper.

## Tool Contract

The canonical tool map lives in [`tool-map.md`](./tool-map.md).

Use that file when updating prompts, examples, or the MCP server surface so the
skill docs stay aligned with the live implementation.

## Related Docs

- [Skill Integration](../docs/skill-integration.md)
- [MCP Server](../docs/mcp-server.md)
- [Contract Spec](../docs/contract-spec.md)
- [Skill Packaging](../docs/skill-package.md)

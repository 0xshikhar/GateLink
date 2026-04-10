# Agent Delegation Registry MCP Server

Dedicated MCP surface for the delegation registry project.

## What it exposes

- policy lookup and listing
- policy validation previews
- audit log reads
- controlled policy lifecycle mutations

## Defaults

- local development reads deployment data from `web-app/src/deployments/localhost.json`
- chain/RPC can be overridden with environment variables
- read-only tools work without a private key
- policy write tools require `MCP_PRIVATE_KEY`

## Scripts

```bash
pnpm dev
pnpm build
pnpm start
```

## Environment

See `src/env.ts` for the full set of variables.

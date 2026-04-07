# Contracts Workspace

This folder contains the Hardhat project for the Agent Delegation Registry.

## What Lives Here

- `src/DelegationRegistry.sol` - policy storage, validation, lifecycle
- `src/PolicyGate.sol` - onchain enforcement wrapper
- `src/MockProtocol.sol` - test target for gate forwarding
- `src/MockUSDC.sol` - test token
- `scripts/deploy-delegation.js` - deploys the registry, gate, and mocks
- `test/DelegationRegistry.js` - contract tests

## Commands

```bash
npm run compile
npm test
npm run deploy:delegation:local
```

## Deployment Output

The deployment script writes JSON artifacts to the repo-level `deployment/` folder.

## Notes

- The registry contract is the policy source of truth.
- The gate contract is the enforcement layer used by agents.
- Keep new contract-specific docs in `docs/contract-spec.md`, not here.


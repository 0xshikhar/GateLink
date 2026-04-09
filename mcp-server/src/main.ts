import express from "express";
import helmet from "helmet";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";

import { env } from "./env";
import { createRegistryMcpServer } from "./server";

const app = express();
const server = createRegistryMcpServer();

app.use(helmet());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

let transport: SSEServerTransport | null = null;

app.get("/", (_req, res) => {
  res.json({
    name: "agent-delegation-registry-mcp",
    status: "ok",
    tools: [
      "policy_get",
      "policy_list",
      "policy_validate",
      "policy_create",
      "policy_update",
      "policy_pause",
      "policy_revoke",
      "audit_list",
      "audit_get",
      "registry_status",
    ],
  });
});

app.get("/sse", async (_req, res) => {
  transport = new SSEServerTransport("/messages", res);
  await server.connect(transport);
});

app.post("/messages", async (req, res) => {
  if (!transport) {
    res.status(400).send("No active SSE transport");
    return;
  }

  await transport.handlePostMessage(req, res);
});

app.listen(env.PORT, () => {
  // Minimal startup output keeps the process usable with MCP clients.
  console.log(`Agent Delegation Registry MCP server listening on ${env.PORT}`);
});

import dotenv from "dotenv";
import { cleanEnv, num, str } from "envalid";

dotenv.config();

export const env = cleanEnv(process.env, {
  CHAIN_ID: num({ default: 31337 }),
  DEPLOYMENT_PATH: str({ default: "" }),
  MCP_PRIVATE_KEY: str({ default: "" }),
  PORT: num({ default: 8787 }),
  POLICY_GATE_ADDRESS: str({ default: "" }),
  REGISTRY_ADDRESS: str({ default: "" }),
  RPC_URL: str({ default: "http://127.0.0.1:8545" }),
  START_BLOCK: num({ default: 0 }),
});

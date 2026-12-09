import { config } from "dotenv";
import { fileURLToPath } from "node:url";
import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { FemtoApiClient } from "./api.js";
import { createServer } from "./server.js";

config({ path: fileURLToPath(new URL("../.env", import.meta.url)) });

const baseUrl = process.env.FEMTO_API_BASE_URL;
const email = process.env.FEMTO_AGENT_EMAIL;
const password = process.env.FEMTO_AGENT_PASSWORD;

if (!baseUrl || !email || !password) {
  console.error("Set FEMTO_API_BASE_URL, FEMTO_AGENT_EMAIL, and FEMTO_AGENT_PASSWORD before starting the MCP server.");
  process.exit(1);
}

const api = new FemtoApiClient(baseUrl, email, password);
serveStdio(() => createServer(api) satisfies McpServer);

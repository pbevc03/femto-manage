import assert from "node:assert/strict";
import { createServer as createHttpServer, type IncomingMessage, type ServerResponse } from "node:http";
import { once } from "node:events";
import { after, before, test } from "node:test";
import { Client } from "@modelcontextprotocol/client";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import { createMcpHandler } from "@modelcontextprotocol/server";
import type { AddressInfo } from "node:net";
import { FemtoApiClient } from "./api.js";
import { createServer } from "./server.js";

const agentEmail = "mcp-agent@example.test";
const agentPassword = "isolated-test-password";
const categoryId = "e412fd79-0739-4ad0-865b-067e96b3d5d4";
let apiBaseUrl: string;
let receivedActivity: unknown;
let backend: ReturnType<typeof createHttpServer>;
let handler: ReturnType<typeof createMcpHandler>;
let client: Client;

function textFromContent(contents: readonly unknown[]): string {
  const first = contents[0];
  return first && typeof first === "object" && "text" in first ? String(first.text) : "";
}

function send(response: ServerResponse, status: number, body: unknown, cookie?: string) {
  response.statusCode = status;
  response.setHeader("content-type", "application/json");
  if (cookie) response.setHeader("set-cookie", cookie);
  response.end(body === undefined ? "" : JSON.stringify(body));
}

async function bodyOf(request: IncomingMessage): Promise<any> {
  const chunks: Buffer[] = [];
  for await (const chunk of request) chunks.push(Buffer.from(chunk));
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

before(async () => {
  backend = createHttpServer(async (request, response) => {
    const path = new URL(request.url ?? "/", "http://local");
    if (path.pathname === "/api/auth/csrf") {
      const session = request.headers.cookie?.includes("logged-in-session") ? "logged-in-session" : "csrf-session";
      send(response, 200, { headerName: "X-CSRF-TOKEN", token: "fresh-csrf" }, `JSESSIONID=${session}; Path=/; HttpOnly`);
      return;
    }
    if (path.pathname === "/api/auth/login" && request.method === "POST") {
      assert.equal(request.headers.cookie, "JSESSIONID=csrf-session");
      assert.equal(request.headers["x-csrf-token"], "fresh-csrf");
      assert.deepEqual(await bodyOf(request), { email: agentEmail, password: agentPassword });
      send(response, 200, { email: agentEmail }, "JSESSIONID=logged-in-session; Path=/; HttpOnly");
      return;
    }
    assert.equal(request.headers.cookie, "JSESSIONID=logged-in-session");
    if (path.pathname === "/api/categories/mine") {
      send(response, 200, [{ id: categoryId, name: "Študij", dailyGoalMinutes: 120 }]);
      return;
    }
    if (path.pathname === "/api/journal/day") {
      assert.equal(path.searchParams.get("date"), "2026-12-09");
      assert.equal(path.searchParams.get("zone"), "Europe/Ljubljana");
      send(response, 200, { date: "2026-12-09", activities: [] });
      return;
    }
    if (path.pathname === "/api/activities" && request.method === "POST") {
      assert.equal(request.headers["x-csrf-token"], "fresh-csrf");
      const activityBody = await bodyOf(request) as Record<string, unknown>;
      receivedActivity = activityBody;
      send(response, 201, { id: "activity-1", ...activityBody });
      return;
    }
    send(response, 404, { message: "not found" });
  });
  backend.listen(0, "127.0.0.1");
  await once(backend, "listening");
  apiBaseUrl = `http://127.0.0.1:${(backend.address() as AddressInfo).port}`;

  const api = new FemtoApiClient(apiBaseUrl, agentEmail, agentPassword);
  handler = createMcpHandler(() => createServer(api));
  const transport = new StreamableHTTPClientTransport(new URL("http://mcp.test/mcp"), {
    fetch: (url, init) => handler.fetch(new Request(url, init)),
  });
  client = new Client({ name: "femto-test-client", version: "1.0.0" }, {
    versionNegotiation: { mode: "auto" },
  });
  await client.connect(transport);
});

after(async () => {
  await client?.close();
  await handler?.close();
  backend?.close();
});

test("registers the three tools and a useful resource", async () => {
  const tools = await client.listTools();
  assert.deepEqual(tools.tools.map((tool) => tool.name).sort(), [
    "create_activity", "get_daily_journal", "list_my_categories",
  ]);
  const resources = await client.listResources();
  assert.equal(resources.resources[0]?.uri, "femto://data-model");
  const resource = await client.readResource({ uri: "femto://data-model" });
  assert.match(textFromContent(resource.contents), /ownership/);
});

test("agent can use two read tools and create an activity", async () => {
  const categories = await client.callTool({ name: "list_my_categories", arguments: {} });
  assert.match(textFromContent(categories.content), /Študij/);
  const journal = await client.callTool({ name: "get_daily_journal", arguments: {
    date: "2026-12-09", zone: "Europe/Ljubljana",
  } });
  assert.match(textFromContent(journal.content), /2026-12-09/);

  const activity = {
    title: "Priprava na izpit",
    startAt: "2026-12-09T10:00:00+01:00",
    endAt: "2026-12-09T11:00:00+01:00",
    categoryId,
    confirmOverlap: false,
  };
  const created = await client.callTool({ name: "create_activity", arguments: activity });
  assert.match(textFromContent(created.content), /activity-1/);
  assert.deepEqual(receivedActivity, activity);
});

test("rejects malformed dates, time zones, and writes before the backend call", async () => {
  const badDate = await client.callTool({ name: "get_daily_journal", arguments: {
    date: "2026-02-31", zone: "Europe/Ljubljana",
  } });
  assert.equal(badDate.isError, true);
  const badZone = await client.callTool({ name: "get_daily_journal", arguments: {
    date: "2026-12-09", zone: "Not/AZone",
  } });
  assert.equal(badZone.isError, true);
  const before = receivedActivity;
  const badActivity = await client.callTool({ name: "create_activity", arguments: {
    title: "Neveljavno", startAt: "2026-12-09T11:00:00+01:00", endAt: "2026-12-09T10:00:00+01:00",
    categoryId, confirmOverlap: false,
  } });
  assert.equal(badActivity.isError, true);
  assert.equal(receivedActivity, before);
});

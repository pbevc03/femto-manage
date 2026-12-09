import { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod/v4";
import type { FemtoApi } from "./api.js";
import { readFileSync } from "node:fs";

const dataModel = readFileSync(new URL("../resources/data-model.md", import.meta.url), "utf8");
const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((value) => {
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}, "Expected a real calendar date in YYYY-MM-DD format.");
const zoneSchema = z.string().min(1).max(100).refine((value) => {
  try { new Intl.DateTimeFormat("en", { timeZone: value }); return true; }
  catch { return false; }
}, "Expected a valid IANA time zone.");
const offsetDateTimeSchema = z.iso.datetime({ offset: true });

function result(data: unknown) {
  return { content: [{ type: "text" as const, text: JSON.stringify(data) }] };
}

export function createServer(api: FemtoApi): McpServer {
  const server = new McpServer({ name: "femto-manage", version: "1.0.0" });

  server.registerTool("list_my_categories", {
    description: "Read the dedicated agent account's own personal categories and daily goals.",
    inputSchema: z.object({}),
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true },
  }, async () => result(await api.listMyCategories()));

  server.registerTool("get_daily_journal", {
    description: "Read the agent account's journal for one date and IANA time zone.",
    inputSchema: z.object({ date: dateSchema, zone: zoneSchema }),
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true },
  }, async ({ date, zone }) => result(await api.getDailyJournal(date, zone)));

  server.registerTool("create_activity", {
    description: "Permanently create a confirmed activity in the dedicated agent account. The host should request user approval before calling this write operation.",
    inputSchema: z.object({
      title: z.string().trim().min(1).max(160),
      startAt: offsetDateTimeSchema,
      endAt: offsetDateTimeSchema,
      categoryId: z.uuid(),
      placeId: z.uuid().optional(),
      description: z.string().max(2000).optional(),
      confirmOverlap: z.boolean().default(false),
    }).refine((value) => Date.parse(value.endAt) > Date.parse(value.startAt), {
      message: "endAt must be later than startAt.", path: ["endAt"],
    }),
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false },
  }, async (input) => result(await api.createActivity(input)));

  server.registerResource("data-model", "femto://data-model", {
    description: "FemtoManage data model, account scope, and privacy boundaries for the MCP tools.",
    mimeType: "text/markdown",
  }, async (uri) => ({ contents: [{ uri: uri.href, text: dataModel }] }));

  return server;
}

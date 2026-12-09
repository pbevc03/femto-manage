# FemtoManage data model for the agent

The MCP server calls the existing authenticated FemtoManage API. Every API
request runs as the dedicated agent account configured in the local environment;
the backend scopes personal categories, activities, and journal entries to that
account. The agent cannot read other users' private data through these tools.

- **Category**: a user's personal activity category, with a name and a daily goal
  in minutes. `list_my_categories` returns only categories owned by the agent.
- **Confirmed activity**: a time interval with a title, category, optional place,
  and optional description. `create_activity` persists a confirmed activity and
  can be configured to confirm an overlap explicitly.
- **Daily journal**: the activities and daily summary for one calendar date in an
  IANA time zone. The date and zone determine day boundaries; private reflection
  data is not exposed as a separate MCP tool.
- **Mentor sharing**: sharing is governed by explicit application settings and
  snapshots. These MCP tools do not create or change sharing permissions.

Writes are subject to the backend's normal authentication, CSRF, validation, and
ownership checks. The MCP host asks for approval before tool execution.

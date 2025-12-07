# Weather MCP Server - Architecture

## Overview
Single-file MCP server that exposes weather tools via the Model Context Protocol using stdio transport.

## Components

```
src/index.ts
    |
    +-- Server Instance (MCP SDK)
    |       |
    |       +-- ListToolsRequestSchema handler
    |       +-- CallToolRequestSchema handler
    |
    +-- Validation Schemas (Zod)
    |       |
    |       +-- GetAlertsArgsSchema
    |       +-- GetForecastArgsSchema
    |
    +-- Helper Functions
    |       |
    |       +-- makeNWSRequest() - HTTP client wrapper
    |       +-- formatAlert() - Alert data formatter
    |
    +-- Transport Layer (StdioServerTransport)
```

## Data Flow

```
MCP Client --> stdio --> Server --> HTTP --> NWS API
                |                              |
                +--------- Response <----------+
```

### Tool Execution Flow
1. Client sends tool call via stdio
2. Server validates input with Zod schema
3. Server makes HTTP request to NWS API
4. Response is formatted and returned to client

## Tools

| Tool | Endpoint | Input | Output |
|------|----------|-------|--------|
| `get_alerts` | `/alerts/active/area/{state}` | state (2-char) | Formatted alerts |
| `get_forecast` | `/points/{lat},{lon}` then `/forecast` | lat, lon | 5-period forecast |

## Design Notes

- **Single entry point**: All logic in `src/index.ts` for simplicity
- **Stateless**: No persistence, each request is independent
- **Fail-safe**: Returns user-friendly error messages on API failures
- **Validation-first**: Input validated before any API calls
- **Two-step forecast**: Points API returns grid, then forecast endpoint is called

## Error Handling
- Zod validation errors return descriptive messages
- Network errors are caught and logged to stderr
- Unknown tools throw explicit errors

# Weather MCP Server - Tech Stack

## Runtime
- **Node.js** - JavaScript runtime
- **TypeScript** - ES2020 target, ES modules

## Core Dependencies
| Package | Purpose |
|---------|---------|
| `@modelcontextprotocol/sdk` | MCP server implementation |
| `axios` | HTTP client for NWS API |
| `zod` | Input validation and schema parsing |

## External API
- **National Weather Service API** (api.weather.gov)
  - No authentication required
  - US locations only

## Build Tools
- TypeScript compiler (`tsc`)
- npm scripts for build/start

## Communication
- MCP protocol over stdio

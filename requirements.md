# Weather MCP Server - Requirements

## Overview
A Model Context Protocol (MCP) server providing weather data tools using the US National Weather Service API.

## Functional Requirements

### Tools
1. **get_alerts** - Fetch active weather alerts for a US state
   - Input: Two-letter state code (e.g., CA, NY)
   - Output: Formatted alert details (event, area, severity, description, instructions)

2. **get_forecast** - Fetch weather forecast for a location
   - Input: Latitude and longitude coordinates
   - Output: 5-period forecast (temperature, wind, detailed forecast)

## Technical Requirements

### Runtime
- Node.js with ES modules
- TypeScript (ES2020 target)

### Dependencies
- `@modelcontextprotocol/sdk` - MCP server implementation
- `axios` - HTTP requests to NWS API
- `zod` - Input validation

### API
- National Weather Service API (api.weather.gov)
- User-Agent: weather-app/1.0
- 30-second request timeout

## Build & Run
```bash
npm install       # Install dependencies
npm run build     # Compile TypeScript
npm start         # Run server
```

## Limitations
- US locations only (NWS API restriction)
- State codes must be exactly 2 characters

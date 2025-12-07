# Weather MCP Server

An MCP server providing weather data tools using the US National Weather Service API.

## Tools

- **get_alerts** - Fetch active weather alerts for a US state
- **get_forecast** - Fetch weather forecast for a location (lat/lon)

## Setup

```bash
npm install
npm run build
npm start
```

## Limitations

- US locations only (NWS API restriction)
- State codes must be 2 characters (e.g., CA, NY)

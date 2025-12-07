#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import axios from "axios";
import { z } from "zod";

// Constants
const NWS_API_BASE = "https://api.weather.gov";
const USER_AGENT = "weather-app/1.0";

// Zod schemas for input validation
const GetAlertsArgsSchema = z.object({
  state: z.string().length(2).describe("Two-letter US state code (e.g. CA, NY)"),
});

const GetForecastArgsSchema = z.object({
  latitude: z.number().describe("Latitude of the location"),
  longitude: z.number().describe("Longitude of the location"),
});

// Helper function for making NWS API requests
async function makeNWSRequest(url: string): Promise<any | null> {
  try {
    const response = await axios.get(url, {
      headers: {
        "User-Agent": USER_AGENT,
        Accept: "application/geo+json",
      },
      timeout: 30000,
    });
    return response.data;
  } catch (error) {
    console.error(`Error making request to ${url}:`, error);
    return null;
  }
}

// Helper function to format alert data
function formatAlert(feature: any): string {
  const props = feature.properties;
  return `
Event: ${props.event || "Unknown"}
Area: ${props.areaDesc || "Unknown"}
Severity: ${props.severity || "Unknown"}
Description: ${props.description || "No description available"}
Instructions: ${props.instruction || "No specific instructions provided"}
`;
}

// Create server instance
const server = new Server(
  {
    name: "weather",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// List available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "get_alerts",
        description: "Get weather alerts for a US state",
        inputSchema: {
          type: "object",
          properties: {
            state: {
              type: "string",
              description: "Two-letter US state code (e.g. CA, NY)",
              minLength: 2,
              maxLength: 2,
            },
          },
          required: ["state"],
        },
      },
      {
        name: "get_forecast",
        description: "Get weather forecast for a location",
        inputSchema: {
          type: "object",
          properties: {
            latitude: {
              type: "number",
              description: "Latitude of the location",
            },
            longitude: {
              type: "number",
              description: "Longitude of the location",
            },
          },
          required: ["latitude", "longitude"],
        },
      },
    ],
  };
});

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    if (name === "get_alerts") {
      const { state } = GetAlertsArgsSchema.parse(args);
      const url = `${NWS_API_BASE}/alerts/active/area/${state.toUpperCase()}`;
      const data = await makeNWSRequest(url);

      if (!data || !data.features) {
        return {
          content: [
            {
              type: "text",
              text: "Unable to fetch alerts or no alerts found.",
            },
          ],
        };
      }

      if (data.features.length === 0) {
        return {
          content: [
            {
              type: "text",
              text: "No active alerts for this state.",
            },
          ],
        };
      }

      const alerts = data.features.map(formatAlert);
      return {
        content: [
          {
            type: "text",
            text: alerts.join("\n---\n"),
          },
        ],
      };
    } else if (name === "get_forecast") {
      const { latitude, longitude } = GetForecastArgsSchema.parse(args);

      // First get the forecast grid endpoint
      const pointsUrl = `${NWS_API_BASE}/points/${latitude},${longitude}`;
      const pointsData = await makeNWSRequest(pointsUrl);

      if (!pointsData) {
        return {
          content: [
            {
              type: "text",
              text: "Unable to fetch forecast data for this location.",
            },
          ],
        };
      }

      // Get the forecast URL from the points response
      const forecastUrl = pointsData.properties.forecast;
      const forecastData = await makeNWSRequest(forecastUrl);

      if (!forecastData) {
        return {
          content: [
            {
              type: "text",
              text: "Unable to fetch detailed forecast.",
            },
          ],
        };
      }

      // Format the periods into a readable forecast
      const periods = forecastData.properties.periods;
      const forecasts = periods.slice(0, 5).map(
        (period: any) => `
${period.name}:
Temperature: ${period.temperature}°${period.temperatureUnit}
Wind: ${period.windSpeed} ${period.windDirection}
Forecast: ${period.detailedForecast}
`
      );

      return {
        content: [
          {
            type: "text",
            text: forecasts.join("\n---\n"),
          },
        ],
      };
    } else {
      throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    return {
      content: [
        {
          type: "text",
          text: `Error: ${error instanceof Error ? error.message : String(error)}`,
        },
      ],
      isError: true,
    };
  }
});

// Start the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Weather MCP server running on stdio");
}

main().catch((error) => {
  console.error("Server error:", error);
  process.exit(1);
});

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const COINGECKO_BASE = "https://api.coingecko.com/api/v3";

// MCP Server
const server = new McpServer({
  name: "crypto",
  version: "1.0.0",
});

// ---------- Helpers ----------
async function fetchJson<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(res.statusText);
    return (await res.json()) as T;
  } catch (err) {
    console.error("Fetch error:", err);
    return null;
  }
}

// ---------- TOOLS ----------

// 1️⃣ Get current price
server.registerTool(
  "get_price",
  {
    description: "Get current price of a cryptocurrency",
    inputSchema: {
      id: z.string().describe("CoinGecko coin id (e.g. solana, bitcoin)"),
      currency: z.string().default("usd"),
    },
  },
  async ({ id, currency }) => {
    const url = `${COINGECKO_BASE}/simple/price?ids=${id}&vs_currencies=${currency}`;
    const data = await fetchJson<any>(url);

    if (!data || !data[id]) {
      return { content: [{ type: "text", text: "Price not found" }] };
    }

    return {
      content: [
        {
          type: "text",
          text: `${id.toUpperCase()} price: ${data[id][currency]} ${currency.toUpperCase()}`,
        },
      ],
    };
  }
);

// 2️⃣ Market data
server.registerTool(
  "get_market_data",
  {
    description: "Get market cap, volume, 24h change",
    inputSchema: {
      id: z.string(),
    },
  },
  async ({ id }) => {
    const url = `${COINGECKO_BASE}/coins/${id}`;
    const data = await fetchJson<any>(url);

    if (!data) {
      return { content: [{ type: "text", text: "Market data not found" }] };
    }

    const m = data.market_data;

    return {
      content: [
        {
          type: "text",
          text: `
${data.name} (${data.symbol.toUpperCase()})
Price: $${m.current_price.usd}
Market Cap: $${m.market_cap.usd}
24h Change: ${m.price_change_percentage_24h}%
24h Volume: $${m.total_volume.usd}
          `.trim(),
        },
      ],
    };
  }
);

// 3️⃣ Price history
server.registerTool(
  "get_price_history",
  {
    description: "Get historical prices (last N days)",
    inputSchema: {
      id: z.string(),
      days: z.number().min(1).max(365),
    },
  },
  async ({ id, days }) => {
    const url = `${COINGECKO_BASE}/coins/${id}/market_chart?vs_currency=usd&days=${days}`;
    const data = await fetchJson<any>(url);

    if (!data) {
      return { content: [{ type: "text", text: "History not found" }] };
    }

    const prices = data.prices
      .slice(-5)
      .map((p: any) => `• $${p[1]}`)
      .join("\n");

    return {
      content: [
        {
          type: "text",
          text: `Last prices for ${id}:\n${prices}`,
        },
      ],
    };
  }
);

// ---------- RUN ----------
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Crypto MCP server running");
}

main();

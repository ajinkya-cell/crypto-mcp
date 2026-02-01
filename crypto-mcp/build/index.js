"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mcp_js_1 = require("@modelcontextprotocol/sdk/server/mcp.js");
const stdio_js_1 = require("@modelcontextprotocol/sdk/server/stdio.js");
const zod_1 = require("zod");
const COINGECKO_BASE = "https://api.coingecko.com/api/v3";
// MCP Server
const server = new mcp_js_1.McpServer({
    name: "crypto",
    version: "1.0.0",
});
// ---------- Helpers ----------
async function fetchJson(url) {
    try {
        const res = await fetch(url);
        if (!res.ok)
            throw new Error(res.statusText);
        return (await res.json());
    }
    catch (err) {
        console.error("Fetch error:", err);
        return null;
    }
}
// ---------- TOOLS ----------
// 1️⃣ Get current price
server.registerTool("get_price", {
    description: "Get current price of a cryptocurrency",
    inputSchema: {
        id: zod_1.z.string().describe("CoinGecko coin id (e.g. solana, bitcoin)"),
        currency: zod_1.z.string().default("usd"),
    },
}, async ({ id, currency }) => {
    const url = `${COINGECKO_BASE}/simple/price?ids=${id}&vs_currencies=${currency}`;
    const data = await fetchJson(url);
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
});
// 2️⃣ Market data
server.registerTool("get_market_data", {
    description: "Get market cap, volume, 24h change",
    inputSchema: {
        id: zod_1.z.string(),
    },
}, async ({ id }) => {
    const url = `${COINGECKO_BASE}/coins/${id}`;
    const data = await fetchJson(url);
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
});
// 3️⃣ Price history
server.registerTool("get_price_history", {
    description: "Get historical prices (last N days)",
    inputSchema: {
        id: zod_1.z.string(),
        days: zod_1.z.number().min(1).max(365),
    },
}, async ({ id, days }) => {
    const url = `${COINGECKO_BASE}/coins/${id}/market_chart?vs_currency=usd&days=${days}`;
    const data = await fetchJson(url);
    if (!data) {
        return { content: [{ type: "text", text: "History not found" }] };
    }
    const prices = data.prices
        .slice(-5)
        .map((p) => `• $${p[1]}`)
        .join("\n");
    return {
        content: [
            {
                type: "text",
                text: `Last prices for ${id}:\n${prices}`,
            },
        ],
    };
});
// ---------- RUN ----------
async function main() {
    const transport = new stdio_js_1.StdioServerTransport();
    await server.connect(transport);
    console.error("Crypto MCP server running");
}
main();

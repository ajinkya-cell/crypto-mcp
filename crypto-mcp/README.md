# Crypto MCP Server

An [MCP](https://modelcontextprotocol.io/) (Model Context Protocol) server that exposes cryptocurrency data via the CoinGecko API. Use it from Cursor or any MCP client to fetch prices, market data, and price history.

## Features

- **get_price** — Current price for a coin (supports any vs_currency, default USD)
- **get_market_data** — Market cap, 24h volume, and 24h price change
- **get_price_history** — Historical prices for the last 1–365 days

## Prerequisites

- Node.js 18+
- pnpm (or npm/yarn)

## Installation

```bash
pnpm install
```

## Build

```bash
pnpm run build
```

## Running the server

The server uses stdio transport. Run the built entrypoint:

```bash
node build/index.js
```

## Using with Cursor

Add the server to your MCP config (e.g. Cursor MCP settings or `mcp.json`):

```json
{
  "mcpServers": {
    "crypto": {
      "command": "node",
      "args": ["/path/to/crypto-mcp/build/index.js"]
    }
  }
}
```

Replace `/path/to/crypto-mcp` with the actual path to this project.

## Tools

| Tool | Description |
|------|-------------|
| `get_price` | Get current price. Params: `id` (CoinGecko coin id), `currency` (default: `usd`) |
| `get_market_data` | Get market cap, volume, 24h change. Params: `id` |
| `get_price_history` | Get last N days of prices. Params: `id`, `days` (1–365) |

## Coin IDs

CoinGecko uses lowercase IDs. Examples:

- `bitcoin`
- `ethereum`
- `solana`
- `cardano`
- `dogecoin`

Full list: [CoinGecko API coins list](https://api.coingecko.com/api/v3/coins/list).

## License

ISC

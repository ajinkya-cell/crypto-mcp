import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import readline from "readline/promises";
import { stdin as input, stdout as output } from "process";

const rl = readline.createInterface({ input, output });

function ask(question) {
  return rl.question(question);
}

async function main() {
  const serverPath = process.argv[2];
  if (!serverPath) {
    console.error("Usage: node cli.js <path-to-mcp-server>");
    process.exit(1);
  }

  // 1️⃣ Connect MCP client
  const client = new Client({
    name: "crypto-cli",
    version: "1.0.0",
  });

  const transport = new StdioClientTransport({
    command: "node",
    args: [serverPath],
  });

  await client.connect(transport);

  const toolsResult = await client.listTools();
  const tools = toolsResult.tools.map(t => t.name);

  console.log("\n✔ Connected to MCP server");
  console.log("Available tools:", tools.join(", "));

  // Common coin list (you can expand or make dynamic later)
  const coins = ["bitcoin", "ethereum", "solana", "polygon"];

  // 🔁 Main loop
  while (true) {
    console.log("\n--------------------------");

    // 2️⃣ Ask coin
    console.log("\nSelect a coin:");
    coins.forEach((c, i) => console.log(`  ${i + 1}. ${c}`));
    console.log("  0. Exit");

    const coinChoice = await ask("> ");
    if (coinChoice === "0") break;

    const coin = coins[Number(coinChoice) - 1];
    if (!coin) {
      console.log("❌ Invalid choice");
      continue;
    }

    // 3️⃣ Ask tool
    console.log("\nSelect an action:");
    console.log("  1. Get price");
    console.log("  2. Get market data");
    console.log("  3. Get price history");
    console.log("  0. Back");

    const action = await ask("> ");

    let result;

    try {
      if (action === "1") {
        result = await client.callTool({
          name: "get_price",
          arguments: { id: coin, currency: "usd" },
        });
      }

      else if (action === "2") {
        result = await client.callTool({
          name: "get_market_data",
          arguments: { id: coin },
        });
      }

      else if (action === "3") {
        const days = await ask("Enter number of days (e.g. 7): ");
        result = await client.callTool({
          name: "get_price_history",
          arguments: { id: coin, days: Number(days) },
        });
      }

      else if (action === "0") {
        continue;
      }

      else {
        console.log("❌ Invalid action");
        continue;
      }

      // 4️⃣ Print result
      console.log("\n📊 Result:\n");
      result.content.forEach(c => {
        if (c.type === "text") console.log(c.text);
      });

    } catch (err) {
      console.log("❌ Tool execution failed:", err.message);
    }
  }

  // Cleanup
  await client.close();
  rl.close();
  console.log("\n👋 Bye!");
}

main();

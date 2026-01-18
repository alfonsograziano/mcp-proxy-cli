#!/usr/bin/env node
import { Command } from "commander";

const program = new Command();

// Get server URL from environment variable or use default
function getServerUrl(): string {
  const port = process.env.MCP_PROXY_SERVER || "3456";
  return `http://localhost:${port}`;
}

// Make HTTP request with error handling
async function makeRequest(
  path: string,
  options: RequestInit = {}
): Promise<any> {
  const url = `${getServerUrl()}${path}`;

  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    if (error instanceof Error) {
      if (error.message.includes("ECONNREFUSED")) {
        console.error("✗ Error: Cannot connect to mcp-proxy-cli-server");
        console.error(
          `  Make sure the server is running at ${getServerUrl()}`
        );
        console.error(
          `  Start it with: mcp-proxy-cli-server start <config-file>`
        );
      } else {
        console.error(`✗ Error: ${error.message}`);
      }
    } else {
      console.error(`✗ Error: ${String(error)}`);
    }
    process.exit(1);
  }
}

// Command: /list/servers
program
  .command("/list/servers")
  .description("List all configured MCP servers")
  .action(async () => {
    const response = await makeRequest("/servers");

    if (response.error) {
      console.error(`✗ Error: ${response.error}`);
      if (response.details) {
        console.error(`  Details: ${response.details}`);
      }
      process.exit(1);
    }

    console.log("\nConfigured MCP Servers:");
    console.log("======================\n");

    if (response.servers.length === 0) {
      console.log("No servers configured");
    } else {
      for (const server of response.servers) {
        const statusIcon =
          server.status === "connected"
            ? "✓"
            : server.status === "connecting"
            ? "⋯"
            : "✗";
        console.log(`${statusIcon} ${server.name} (${server.status})`);
        console.log(`  Command: ${server.config.command}`);
        console.log(`  Args: ${JSON.stringify(server.config.args)}`);
        console.log(`  Tools: ${JSON.stringify(server.config.tools)}`);
        console.log();
      }
    }
  });

// Command: /list/tools
program
  .command("/list/tools")
  .description("List all available tools")
  .option("-s, --server <name>", "Filter tools by server name")
  .action(async (options) => {
    const query = options.server ? `?server=${options.server}` : "";
    const response = await makeRequest(`/tools${query}`);

    if (response.error) {
      console.error(`✗ Error: ${response.error}`);
      if (response.details) {
        console.error(`  Details: ${response.details}`);
      }
      process.exit(1);
    }

    const serverInfo = options.server ? ` from "${options.server}"` : "";
    console.log(`\nAvailable Tools${serverInfo}:`);
    console.log("=".repeat(40));
    console.log();

    if (response.tools.length === 0) {
      console.log("No tools available");
    } else {
      for (const tool of response.tools) {
        console.log(`• ${tool.name}`);
        if (tool.description) {
          console.log(`  ${tool.description}`);
        }
        console.log(`  Input Schema: ${JSON.stringify(tool.inputSchema)}`);
        console.log();
      }
    }
  });

// Command: /tool/call
program
  .command("/tool/call")
  .description("Call a tool with JSON input")
  .argument("<toolName>", "Name of the tool to call")
  .argument("<jsonInput>", "JSON-serialized input for the tool")
  .option("-s, --server <name>", "Specify which server to use")
  .action(async (toolName, jsonInput, options) => {
    // Parse JSON input
    let input: Record<string, any>;
    try {
      input = JSON.parse(jsonInput);
    } catch (error) {
      console.error("✗ Error: Invalid JSON input");
      console.error(
        `  Received: ${jsonInput.substring(0, 100)}${
          jsonInput.length > 100 ? "..." : ""
        }`
      );
      process.exit(1);
    }

    // Prepare request body
    const body: any = {
      toolName,
      input,
    };

    if (options.server) {
      body.server = options.server;
    }

    // Make the request
    const response = await makeRequest("/tools/call", {
      method: "POST",
      body: JSON.stringify(body),
    });

    if (response.error) {
      console.error(`✗ Error: ${response.error}`);
      if (response.details) {
        console.error(`  Details: ${response.details}`);
      }
      process.exit(1);
    }

    // Output the response
    console.log("\nTool Response:");
    console.log("=============\n");
    console.log(JSON.stringify(response, null, 2));
  });

// Command: /list/resources
program
  .command("/list/resources")
  .description("List all available resources")
  .option("-s, --server <name>", "Filter resources by server name")
  .action(async (options) => {
    const query = options.server ? `?server=${options.server}` : "";
    const response = await makeRequest(`/resources${query}`);

    if (response.error) {
      console.error(`✗ Error: ${response.error}`);
      if (response.details) {
        console.error(`  Details: ${response.details}`);
      }
      process.exit(1);
    }

    const serverInfo = options.server ? ` from "${options.server}"` : "";
    console.log(`\nAvailable Resources${serverInfo}:`);
    console.log("=".repeat(40));
    console.log();

    if (response.resources.length === 0) {
      console.log("No resources available");
    } else {
      for (const resource of response.resources) {
        console.log(`• ${resource.name}`);
        console.log(`  URI: ${resource.uri}`);
        if (resource.description) {
          console.log(`  ${resource.description}`);
        }
        if (resource.mimeType) {
          console.log(`  MIME Type: ${resource.mimeType}`);
        }
        console.log();
      }
    }
  });

// Command: /resource/read
program
  .command("/resource/read")
  .description("Read a resource by URI")
  .argument("<uri>", "URI of the resource to read")
  .option("-s, --server <name>", "Specify which server to use")
  .action(async (uri, options) => {
    const body: any = { uri };

    if (options.server) {
      body.server = options.server;
    }

    const response = await makeRequest("/resources/read", {
      method: "POST",
      body: JSON.stringify(body),
    });

    if (response.error) {
      console.error(`✗ Error: ${response.error}`);
      if (response.details) {
        console.error(`  Details: ${response.details}`);
      }
      process.exit(1);
    }

    console.log("\nResource Contents:");
    console.log("=================\n");
    console.log(JSON.stringify(response, null, 2));
  });

// Command: /list/prompts
program
  .command("/list/prompts")
  .description("List all available prompts")
  .option("-s, --server <name>", "Filter prompts by server name")
  .action(async (options) => {
    const query = options.server ? `?server=${options.server}` : "";
    const response = await makeRequest(`/prompts${query}`);

    if (response.error) {
      console.error(`✗ Error: ${response.error}`);
      if (response.details) {
        console.error(`  Details: ${response.details}`);
      }
      process.exit(1);
    }

    const serverInfo = options.server ? ` from "${options.server}"` : "";
    console.log(`\nAvailable Prompts${serverInfo}:`);
    console.log("=".repeat(40));
    console.log();

    if (response.prompts.length === 0) {
      console.log("No prompts available");
    } else {
      for (const prompt of response.prompts) {
        console.log(`• ${prompt.name}`);
        if (prompt.description) {
          console.log(`  ${prompt.description}`);
        }
        if (prompt.arguments && prompt.arguments.length > 0) {
          console.log(`  Arguments:`);
          for (const arg of prompt.arguments) {
            const required = arg.required ? " (required)" : "";
            console.log(`    - ${arg.name}${required}`);
            if (arg.description) {
              console.log(`      ${arg.description}`);
            }
          }
        }
        console.log();
      }
    }
  });

// Command: /prompt/get
program
  .command("/prompt/get")
  .description("Get a prompt with optional arguments")
  .argument("<promptName>", "Name of the prompt to get")
  .argument("[jsonArgs]", "JSON-serialized arguments for the prompt", "{}")
  .option("-s, --server <name>", "Specify which server to use")
  .action(async (promptName, jsonArgs, options) => {
    let promptArguments: Record<string, string> = {};
    
    if (jsonArgs && jsonArgs !== "{}") {
      try {
        promptArguments = JSON.parse(jsonArgs);
      } catch (error) {
        console.error("✗ Error: Invalid JSON arguments");
        console.error(`  Received: ${jsonArgs.substring(0, 100)}${jsonArgs.length > 100 ? "..." : ""}`);
        process.exit(1);
      }
    }

    const body: any = {
      promptName,
      arguments: promptArguments,
    };

    if (options.server) {
      body.server = options.server;
    }

    const response = await makeRequest("/prompts/get", {
      method: "POST",
      body: JSON.stringify(body),
    });

    if (response.error) {
      console.error(`✗ Error: ${response.error}`);
      if (response.details) {
        console.error(`  Details: ${response.details}`);
      }
      process.exit(1);
    }

    console.log("\nPrompt Response:");
    console.log("===============\n");
    console.log(JSON.stringify(response, null, 2));
  });

// Command: stop
program
  .command("stop")
  .description("Stop the mcp-proxy-cli-server")
  .action(async () => {
    try {
      await makeRequest("/shutdown", {
        method: "POST",
        body: JSON.stringify({}),
      });
      console.log("✓ Server stopped successfully");
    } catch (error) {
      // Server closes connection immediately after shutting down,
      // which can cause a fetch error - this is expected behavior
      if (
        error instanceof Error &&
        (error.message.includes("fetch failed") ||
          error.message.includes("ECONNRESET") ||
          error.message.includes("ECONNREFUSED"))
      ) {
        console.log("✓ Server stopped");
      } else {
        throw error;
      }
    }
  });

// Default behavior
program
  .name("mcp-proxy-cli")
  .description("CLI client for interacting with MCP servers")
  .version("0.1.0");

// Parse arguments
program.parse();

// If no command was provided, show help
if (process.argv.length < 3) {
  program.help();
}

#!/usr/bin/env node
import Fastify from "fastify";
import { readFile } from "fs/promises";
import { resolve } from "path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { spawn } from "child_process";
import type {
  Config,
  MCPServerConfig,
  ListServersResponse,
  ListToolsResponse,
  CallToolRequest,
  CallToolResponse,
  ErrorResponse,
  Tool,
  Resource,
  ListResourcesResponse,
  ReadResourceRequest,
  ReadResourceResponse,
  Prompt,
  ListPromptsResponse,
  GetPromptRequest,
  GetPromptResponse,
} from "../shared/types.js";

// Store MCP clients and their configurations
interface MCPClientEntry {
  name: string;
  config: MCPServerConfig;
  client: Client;
  status: "connected" | "connecting" | "error";
}

const mcpClients = new Map<string, MCPClientEntry>();
let fastify: any;

async function loadConfig(configPath: string): Promise<Config> {
  try {
    const configContent = await readFile(resolve(configPath), "utf-8");
    const config = JSON.parse(configContent) as Config;
    return config;
  } catch (error) {
    console.error(`Failed to load config from ${configPath}:`, error);
    throw error;
  }
}

async function initializeMCPClient(
  name: string,
  config: MCPServerConfig
): Promise<void> {
  console.log(`Initializing MCP client for "${name}"...`);

  const client = new Client(
    {
      name: `mcp-proxy-cli-${name}`,
      version: "1.0.0",
    },
    {
      capabilities: {},
    }
  );

  const entry: MCPClientEntry = {
    name,
    config,
    client,
    status: "connecting",
  };

  mcpClients.set(name, entry);

  try {
    // Spawn the MCP server process
    const envVars: Record<string, string> = {};
    
    // Copy process.env, filtering out undefined values
    for (const [key, value] of Object.entries(process.env)) {
      if (value !== undefined) {
        envVars[key] = value;
      }
    }
    
    // Add config env vars
    Object.assign(envVars, config.env);
    
    const transport = new StdioClientTransport({
      command: config.command,
      args: config.args,
      env: envVars,
    });

    await client.connect(transport);
    entry.status = "connected";
    console.log(`✓ MCP client "${name}" connected successfully`);
  } catch (error) {
    entry.status = "error";
    console.error(`✗ Failed to connect MCP client "${name}":`, error);
  }
}

// Helper function to check if all tools are allowed
function allowsAllTools(config: MCPServerConfig): boolean {
  return !config.tools || (config.tools.length === 1 && config.tools[0] === "*");
}

// Helper function to check if a specific tool is allowed
function isToolAllowed(toolName: string, config: MCPServerConfig): boolean {
  if (allowsAllTools(config)) {
    return true;
  }
  return config.tools!.includes(toolName);
}

async function startServer(configPath: string, port: number = 3456) {
  // Load configuration
  const config = await loadConfig(configPath);

  // Initialize all MCP clients
  const initPromises = Object.entries(config.mcpServers).map(([name, cfg]) =>
    initializeMCPClient(name, cfg)
  );
  await Promise.allSettled(initPromises);

  // Create Fastify server
  fastify = Fastify({
    logger: false,
  });

  // Register JSON body parser (automatically included in Fastify 4+)
  // No additional plugin needed for JSON parsing

  // Health check endpoint
  fastify.get("/health", async () => {
    return { status: "ok" };
  });

  // List all servers
  fastify.get("/servers", async () => {
    const servers = Array.from(mcpClients.values()).map((entry) => ({
      name: entry.name,
      config: entry.config,
      status: entry.status,
    }));

    const response: ListServersResponse = { servers };
    return response;
  });

  // List tools (optionally filtered by server)
  fastify.get(
    "/tools",
    async (request: any) => {
      const { server: serverName } = request.query as { server?: string };
      const tools: Tool[] = [];

      if (serverName) {
        // List tools from a specific server
        const entry = mcpClients.get(serverName);
        if (!entry) {
          return {
            error: `Server "${serverName}" not found`,
          } as ErrorResponse;
        }

        if (entry.status !== "connected") {
          return {
            error: `Server "${serverName}" is not connected`,
            details: `Status: ${entry.status}`,
          } as ErrorResponse;
        }

        try {
          const result = await entry.client.listTools();
          const serverTools = result.tools.map((tool) => ({
            name: tool.name,
            description: tool.description,
            inputSchema: tool.inputSchema,
          }));

          // Apply tool filtering
          if (allowsAllTools(entry.config)) {
            tools.push(...serverTools);
          } else {
            const filtered = serverTools.filter((tool) =>
              isToolAllowed(tool.name, entry.config)
            );
            tools.push(...filtered);
          }
        } catch (error) {
          return {
            error: `Failed to list tools from server "${serverName}"`,
            details: error instanceof Error ? error.message : String(error),
          } as ErrorResponse;
        }
      } else {
        // List tools from all servers
        for (const [name, entry] of mcpClients.entries()) {
          if (entry.status !== "connected") continue;

          try {
            const result = await entry.client.listTools();
            const serverTools = result.tools.map((tool) => ({
              name: tool.name,
              description: tool.description,
              inputSchema: tool.inputSchema,
            }));

            // Apply tool filtering
            if (allowsAllTools(entry.config)) {
              tools.push(...serverTools);
            } else {
              const filtered = serverTools.filter((tool) =>
                isToolAllowed(tool.name, entry.config)
              );
              tools.push(...filtered);
            }
          } catch (error) {
            console.error(`Failed to list tools from "${name}":`, error);
          }
        }
      }

      const response: ListToolsResponse = { tools };
      return response;
    }
  );

  // Call a tool
  fastify.post("/tools/call", async (request: any) => {
    const { toolName, input, server: serverName } = request.body as CallToolRequest;

    if (!toolName) {
      return {
        error: "toolName is required",
      } as ErrorResponse;
    }

    // Find which server has this tool
    let targetEntry: MCPClientEntry | undefined;

    if (serverName) {
      targetEntry = mcpClients.get(serverName);
      if (!targetEntry) {
        return {
          error: `Server "${serverName}" not found`,
        } as ErrorResponse;
      }
    } else {
      // Find the first server that has this tool
      for (const entry of mcpClients.values()) {
        if (entry.status !== "connected") continue;

        try {
          const result = await entry.client.listTools();
          const hasTool = result.tools.some((tool) => tool.name === toolName);

          // Check if tool is allowed by filter
          const isAllowed = isToolAllowed(toolName, entry.config);

          if (hasTool && isAllowed) {
            targetEntry = entry;
            break;
          }
        } catch (error) {
          console.error(`Error checking tools for ${entry.name}:`, error);
        }
      }
    }

    if (!targetEntry) {
      return {
        error: `Tool "${toolName}" not found in any connected server`,
      } as ErrorResponse;
    }

    if (targetEntry.status !== "connected") {
      return {
        error: `Server "${targetEntry.name}" is not connected`,
        details: `Status: ${targetEntry.status}`,
      } as ErrorResponse;
    }

    try {
      const result = await targetEntry.client.callTool({
        name: toolName,
        arguments: input || {},
      });

      const response: CallToolResponse = {
        content: result.content as Array<{
          type: string;
          text?: string;
          [key: string]: any;
        }>,
        isError: result.isError as boolean | undefined,
      };

      return response;
    } catch (error) {
      return {
        error: `Failed to call tool "${toolName}"`,
        details: error instanceof Error ? error.message : String(error),
      } as ErrorResponse;
    }
  });

  // List resources (optionally filtered by server)
  fastify.get("/resources", async (request: any) => {
    const { server: serverName } = request.query as { server?: string };
    const resources: Resource[] = [];

    if (serverName) {
      // List resources from a specific server
      const entry = mcpClients.get(serverName);
      if (!entry) {
        return {
          error: `Server "${serverName}" not found`,
        } as ErrorResponse;
      }

      if (entry.status !== "connected") {
        return {
          error: `Server "${serverName}" is not connected`,
          details: `Status: ${entry.status}`,
        } as ErrorResponse;
      }

      try {
        const result = await entry.client.listResources();
        resources.push(...result.resources.map((resource) => ({
          uri: resource.uri,
          name: resource.name,
          description: resource.description,
          mimeType: resource.mimeType,
        })));
      } catch (error) {
        return {
          error: `Failed to list resources from server "${serverName}"`,
          details: error instanceof Error ? error.message : String(error),
        } as ErrorResponse;
      }
    } else {
      // List resources from all servers
      for (const [name, entry] of mcpClients.entries()) {
        if (entry.status !== "connected") continue;

        try {
          const result = await entry.client.listResources();
          resources.push(...result.resources.map((resource) => ({
            uri: resource.uri,
            name: resource.name,
            description: resource.description,
            mimeType: resource.mimeType,
          })));
        } catch (error) {
          console.error(`Failed to list resources from "${name}":`, error);
        }
      }
    }

    const response: ListResourcesResponse = { resources };
    return response;
  });

  // Read a resource
  fastify.post("/resources/read", async (request: any) => {
    const { uri, server: serverName } = request.body as ReadResourceRequest;

    if (!uri) {
      return {
        error: "uri is required",
      } as ErrorResponse;
    }

    // Find which server has this resource
    let targetEntry: MCPClientEntry | undefined;

    if (serverName) {
      targetEntry = mcpClients.get(serverName);
      if (!targetEntry) {
        return {
          error: `Server "${serverName}" not found`,
        } as ErrorResponse;
      }
    } else {
      // Find the first server that has this resource
      for (const entry of mcpClients.values()) {
        if (entry.status !== "connected") continue;

        try {
          const result = await entry.client.listResources();
          const hasResource = result.resources.some((r) => r.uri === uri);
          if (hasResource) {
            targetEntry = entry;
            break;
          }
        } catch (error) {
          console.error(`Error checking resources for ${entry.name}:`, error);
        }
      }
    }

    if (!targetEntry) {
      return {
        error: `Resource "${uri}" not found in any connected server`,
      } as ErrorResponse;
    }

    if (targetEntry.status !== "connected") {
      return {
        error: `Server "${targetEntry.name}" is not connected`,
        details: `Status: ${targetEntry.status}`,
      } as ErrorResponse;
    }

    try {
      const result = await targetEntry.client.readResource({ uri });

      const response: ReadResourceResponse = {
        contents: result.contents as Array<{
          uri: string;
          mimeType?: string;
          text?: string;
          blob?: string;
          [key: string]: any;
        }>,
      };

      return response;
    } catch (error) {
      return {
        error: `Failed to read resource "${uri}"`,
        details: error instanceof Error ? error.message : String(error),
      } as ErrorResponse;
    }
  });

  // List prompts (optionally filtered by server)
  fastify.get("/prompts", async (request: any) => {
    const { server: serverName } = request.query as { server?: string };
    const prompts: Prompt[] = [];

    if (serverName) {
      // List prompts from a specific server
      const entry = mcpClients.get(serverName);
      if (!entry) {
        return {
          error: `Server "${serverName}" not found`,
        } as ErrorResponse;
      }

      if (entry.status !== "connected") {
        return {
          error: `Server "${serverName}" is not connected`,
          details: `Status: ${entry.status}`,
        } as ErrorResponse;
      }

      try {
        const result = await entry.client.listPrompts();
        prompts.push(...result.prompts.map((prompt) => ({
          name: prompt.name,
          description: prompt.description,
          arguments: prompt.arguments?.map((arg) => ({
            name: arg.name,
            description: arg.description,
            required: arg.required,
          })),
        })));
      } catch (error) {
        return {
          error: `Failed to list prompts from server "${serverName}"`,
          details: error instanceof Error ? error.message : String(error),
        } as ErrorResponse;
      }
    } else {
      // List prompts from all servers
      for (const [name, entry] of mcpClients.entries()) {
        if (entry.status !== "connected") continue;

        try {
          const result = await entry.client.listPrompts();
          prompts.push(...result.prompts.map((prompt) => ({
            name: prompt.name,
            description: prompt.description,
            arguments: prompt.arguments?.map((arg) => ({
              name: arg.name,
              description: arg.description,
              required: arg.required,
            })),
          })));
        } catch (error) {
          console.error(`Failed to list prompts from "${name}":`, error);
        }
      }
    }

    const response: ListPromptsResponse = { prompts };
    return response;
  });

  // Get a prompt
  fastify.post("/prompts/get", async (request: any) => {
    const { promptName, arguments: promptArgs, server: serverName } = request.body as GetPromptRequest;

    if (!promptName) {
      return {
        error: "promptName is required",
      } as ErrorResponse;
    }

    // Find which server has this prompt
    let targetEntry: MCPClientEntry | undefined;

    if (serverName) {
      targetEntry = mcpClients.get(serverName);
      if (!targetEntry) {
        return {
          error: `Server "${serverName}" not found`,
        } as ErrorResponse;
      }
    } else {
      // Find the first server that has this prompt
      for (const entry of mcpClients.values()) {
        if (entry.status !== "connected") continue;

        try {
          const result = await entry.client.listPrompts();
          const hasPrompt = result.prompts.some((p) => p.name === promptName);
          if (hasPrompt) {
            targetEntry = entry;
            break;
          }
        } catch (error) {
          console.error(`Error checking prompts for ${entry.name}:`, error);
        }
      }
    }

    if (!targetEntry) {
      return {
        error: `Prompt "${promptName}" not found in any connected server`,
      } as ErrorResponse;
    }

    if (targetEntry.status !== "connected") {
      return {
        error: `Server "${targetEntry.name}" is not connected`,
        details: `Status: ${targetEntry.status}`,
      } as ErrorResponse;
    }

    try {
      const result = await targetEntry.client.getPrompt({
        name: promptName,
        arguments: promptArgs || {},
      });

      const response: GetPromptResponse = {
        description: result.description,
        messages: result.messages as Array<{
          role: "user" | "assistant";
          content: {
            type: string;
            text?: string;
            [key: string]: any;
          };
        }>,
      };

      return response;
    } catch (error) {
      return {
        error: `Failed to get prompt "${promptName}"`,
        details: error instanceof Error ? error.message : String(error),
      } as ErrorResponse;
    }
  });

  // Shutdown endpoint
  fastify.post("/shutdown", async () => {
    console.log("\nShutting down server...");
    // Delay shutdown to allow response to be sent
    setImmediate(() => {
      shutdown();
    });
    return { message: "Server shutting down" };
  });

  // Start the server
  try {
    await fastify.listen({ port, host: "127.0.0.1" });
    console.log(`\n✓ Server running at http://localhost:${port}`);
    console.log(
      `  Set MCP_PROXY_SERVER environment variable: export MCP_PROXY_SERVER=${port}\n`
    );
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

async function shutdown() {
  // Close all MCP clients
  for (const [name, entry] of mcpClients.entries()) {
    try {
      await entry.client.close();
      console.log(`✓ Closed MCP client "${name}"`);
    } catch (error) {
      console.error(`Failed to close MCP client "${name}":`, error);
    }
  }

  // Close Fastify server
  if (fastify) {
    await fastify.close();
  }

  process.exit(0);
}

// Handle graceful shutdown
process.on("SIGINT", async () => {
  console.log("\nReceived SIGINT, shutting down gracefully...");
  await shutdown();
});

process.on("SIGTERM", async () => {
  console.log("\nReceived SIGTERM, shutting down gracefully...");
  await shutdown();
});

// Parse command line arguments
const args = process.argv.slice(2);

if (args.length < 2 || args[0] !== "start") {
  console.error("Usage: mcp-proxy-cli-server start <config-file> [--port PORT]");
  process.exit(1);
}

const configPath = args[1];
let port = 3456;

// Check for --port flag
const portIndex = args.indexOf("--port");
if (portIndex !== -1 && args[portIndex + 1]) {
  port = parseInt(args[portIndex + 1], 10);
  if (isNaN(port)) {
    console.error("Invalid port number");
    process.exit(1);
  }
}

startServer(configPath, port).catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});

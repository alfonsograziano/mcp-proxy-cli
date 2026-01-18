---
name: Implement mcp-proxy-cli
overview: Build a CLI tool with server-client architecture for interacting with multiple MCP servers. The server maintains persistent MCP client connections while the CLI provides commands to list servers, tools, and call tools.
todos:
  - id: setup
    content: Initialize project with package.json, TypeScript, and dependencies
    status: completed
  - id: types
    content: Create shared types and interfaces
    status: completed
    dependencies:
      - setup
  - id: server-http
    content: Implement HTTP server with basic endpoints
    status: completed
    dependencies:
      - types
  - id: server-mcp
    content: Integrate MCP SDK and initialize clients from config
    status: completed
    dependencies:
      - server-http
  - id: tool-execution
    content: Implement tool listing and execution endpoints
    status: completed
    dependencies:
      - server-mcp
  - id: cli-commands
    content: Build CLI client with all commands using commander.js
    status: completed
    dependencies:
      - types
  - id: lifecycle
    content: Add server stop command and graceful shutdown
    status: completed
    dependencies:
      - server-http
      - cli-commands
  - id: error-handling
    content: Add comprehensive error handling and user-friendly messages
    status: completed
    dependencies:
      - tool-execution
      - cli-commands
  - id: build-scripts
    content: Setup build scripts and create executable bins
    status: completed
    dependencies:
      - setup
      - server-http
      - cli-commands
---

# Implement mcp-proxy-cli

## Architecture Overview

```mermaid
graph TB
    User[User Terminal]
    CLI[mcp-proxy-cli Client]
    Server[mcp-proxy-cli-server HTTP Server]
    Config[config.json]
    MCP1[MCP Server 1]
    MCP2[MCP Server 2]
    MCPN[MCP Server N]
    
    User -->|"commands"| CLI
    CLI -->|"HTTP requests"| Server
    Server -->|"reads on startup"| Config
    Server -->|"maintains connections"| MCP1
    Server -->|"maintains connections"| MCP2
    Server -->|"maintains connections"| MCPN
```

## Implementation Structure

Create 3 main packages:

- **[src/server/index.ts](src/server/index.ts)**: HTTP server managing MCP client connections
- **[src/cli/index.ts](src/cli/index.ts)**: Client CLI parsing commands and making HTTP requests
- **[src/shared/types.ts](src/shared/types.ts)**: Shared TypeScript interfaces

## Key Components

### 1. Configuration Schema ([src/shared/types.ts](src/shared/types.ts))

Supports the standard MCP config format:

```typescript
interface MCPServerConfig {
  type: "local"; // support for other types can be added later
  command: string;
  args: string[];
  tools: string[]; // ["*"] for all tools, or specific tool names
  env: Record<string, string>;
}

interface Config {
  mcpServers: Record<string, MCPServerConfig>; // key is server name
}
```

Example config.json:

```json
{
  "mcpServers": {
    "everything": {
      "type": "local",
      "command": "npx",
      "tools": ["*"],
      "args": ["-y", "@modelcontextprotocol/server-everything"],
      "env": {}
    }
  }
}
```

The "everything" server from [modelcontextprotocol/servers](https://github.com/modelcontextprotocol/servers/tree/main/src/everything) will be used as the primary test case.

### 2. Server Implementation ([src/server/index.ts](src/server/index.ts))

**Responsibilities:**

- Read and parse config file from CLI argument
- Initialize MCP clients for each server in `mcpServers` using `@modelcontextprotocol/sdk`
- Start Fastify HTTP server with endpoints:
  - `GET /health` - health check
  - `GET /servers` - list all configured servers
  - `GET /tools?server=<name>` - list tools (optionally filtered by server)
  - `POST /tools/call` - execute a tool with `{ toolName: string, input: object, server?: string }`
- Maintain MCP client connections and handle reconnection logic
- Graceful shutdown on SIGINT/SIGTERM
- Print server URL on startup (e.g., "Server running at http://localhost:3456")

**Key Dependencies:**

- `@modelcontextprotocol/sdk` for MCP client
- `fastify` for HTTP server
- `tsx` for running TypeScript

### 3. CLI Client Implementation ([src/cli/index.ts](src/cli/index.ts))

**Commands (using commander.js):**

- `mcp-proxy-cli /list/servers` → `GET http://localhost:${MCP_PROXY_SERVER}/servers`
- `mcp-proxy-cli /list/tools [--server <name>] `→ `GET http://localhost:${MCP_PROXY_SERVER}/tools?server=<name>`
- `mcp-proxy-cli /tool/call <toolName> <jsonInput> [--server <name>] `→ `POST http://localhost:${MCP_PROXY_SERVER}/tools/call`
- `mcp-proxy-cli stop` → `POST http://localhost:${MCP_PROXY_SERVER}/shutdown`

**Server Discovery:**

- Read `MCP_PROXY_SERVER` environment variable
- Default to `3456` if not set
- Show helpful error if server is unreachable

### 4. Package Configuration

**[package.json](package.json):**

```json
{
  "name": "mcp-proxy-cli",
  "bin": {
    "mcp-proxy-cli": "./dist/cli/index.js",
    "mcp-proxy-cli-server": "./dist/server/index.js"
  },
  "scripts": {
    "build": "tsc",
    "dev:server": "tsx src/server/index.ts",
    "dev:cli": "tsx src/cli/index.ts"
  }
}
```

**Dependencies:**

- `@modelcontextprotocol/sdk` - MCP protocol
- `commander` - CLI framework
- `fastify` - HTTP server
- `tsx` - TypeScript execution
- `typescript` - TypeScript compiler
- `@types/node` - Type definitions

### 5. Server Lifecycle Management

**Starting the server:**

```bash
mcp-proxy-cli-server start ./config.json
# Server starts, prints "Server running at http://localhost:3456"
# Set MCP_PROXY_SERVER=http://localhost:3456 in your shell
# Runs until Ctrl+C or 'stop' command
```

**Stopping the server:**

```bash
mcp-proxy-cli stop
# Sends shutdown signal, server closes MCP connections gracefully
```

## Implementation Steps

1. **Project Setup**: Initialize package.json, install dependencies, setup TypeScript config
2. **Shared Types**: Define interfaces for config, API requests/responses
3. **Server Core**: Fastify HTTP server with health endpoint and config loading
4. **MCP Integration**: Initialize MCP clients from config using stdio transport, handle tool listing
5. **Tool Execution**: Implement POST /tools/call endpoint with proper error handling
6. **CLI Commands**: Implement all 4 commands using commander.js
7. **Server Management**: Add stop command and graceful shutdown
8. **Error Handling**: Add proper error messages, connection failures, timeouts
9. **Test with Everything Server**: Create example config, test all endpoints with the Everything MCP server
10. **Build & Test**: Create build scripts, verify with Everything server

## Notes

- The server keeps MCP clients connected to avoid initialization overhead
- Environment variable approach allows flexible port configuration
- Standard MCP config format matches existing tools (like Claude Desktop)
- Fastify provides excellent performance and TypeScript support
- Commander.js provides excellent CLI parsing with minimal boilerplate
- The `tools: ["*"]` field allows filtering which tools to expose per server
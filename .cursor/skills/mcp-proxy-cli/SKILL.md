---
name: mcp-proxy-cli
description: Use mcp-proxy-cli to interact with MCP servers when direct MCP access is unavailable. This skill provides commands for listing servers, tools, resources, prompts, and calling tools via a proxy server.
---

# MCP Proxy CLI Skill

## Critical Context

**IMPORTANT**: When working in this environment, assume that you **DO NOT have direct access to MCP (Model Context Protocol)**. Instead, you MUST use the `mcp-proxy-cli` tool to interact with any MCP servers.

## When to Use This Skill

Use this skill whenever you need to:
- Call MCP tools
- List available MCP tools, resources, or prompts
- Read MCP resources
- Get MCP prompts
- Interact with any MCP server functionality

## Architecture Overview

`mcp-proxy-cli` uses a server-client architecture:

1. **mcp-proxy-cli-server**: A background server that maintains persistent connections to MCP servers
2. **mcp-proxy-cli**: A CLI client for interacting with the server

This separation avoids the overhead of initializing MCP connections on every command.

## Prerequisites

Before using any mcp-proxy-cli commands, ensure:

1. The server is running:
   ```bash
   mcp-proxy-cli-server start ./config.json
   ```

2. The `MCP_PROXY_SERVER` environment variable is set (defaults to port 3456):
   ```bash
   export MCP_PROXY_SERVER=3456
   ```

3. Check if the server is running by listing servers:
   ```bash
   mcp-proxy-cli /list/servers
   ```

## Available Commands

### 1. List All Servers

Lists all configured MCP servers and their connection status.

```bash
mcp-proxy-cli /list/servers
```

**Use this to**: Check which MCP servers are available and their connection status.

### 2. List Tools

Lists all available tools from MCP servers.

```bash
# List tools from all servers
mcp-proxy-cli /list/tools

# List tools from a specific server
mcp-proxy-cli /list/tools --server <server-name>
```

**Use this to**: Discover what tools are available before calling them.

### 3. Call a Tool

Executes an MCP tool with the provided JSON input.

```bash
# Auto-detect which server has the tool
mcp-proxy-cli /tool/call <toolName> '<jsonInput>'

# Call a tool on a specific server
mcp-proxy-cli /tool/call <toolName> '<jsonInput>' --server <server-name>
```

**Example**:
```bash
mcp-proxy-cli /tool/call echo '{"message":"Hello, World!"}'
```

**Important Notes**:
- The JSON input must be properly formatted and quoted
- Use single quotes around the JSON to avoid shell interpretation issues
- The tool name is case-sensitive

### 4. List Resources

Lists all available resources from MCP servers.

```bash
# List resources from all servers
mcp-proxy-cli /list/resources

# List resources from a specific server
mcp-proxy-cli /list/resources --server <server-name>
```

**Use this to**: Discover available resources before reading them.

### 5. Read a Resource

Reads the content of an MCP resource by its URI.

```bash
# Read a resource by URI
mcp-proxy-cli /resource/read "<uri>"

# Read a resource from a specific server
mcp-proxy-cli /resource/read "<uri>" --server <server-name>
```

**Example**:
```bash
mcp-proxy-cli /resource/read "demo://resource/static/document/features.md"
```

**Important**: URIs must be quoted if they contain special characters.

### 6. List Prompts

Lists all available prompts from MCP servers.

```bash
# List prompts from all servers
mcp-proxy-cli /list/prompts

# List prompts from a specific server
mcp-proxy-cli /list/prompts --server <server-name>
```

**Use this to**: Discover available prompts and their required arguments.

### 7. Get a Prompt

Retrieves a prompt with optional arguments.

```bash
# Get a prompt without arguments
mcp-proxy-cli /prompt/get <promptName>

# Get a prompt with arguments
mcp-proxy-cli /prompt/get <promptName> '<jsonArgs>'

# Get a prompt from a specific server
mcp-proxy-cli /prompt/get <promptName> '<jsonArgs>' --server <server-name>
```

**Example**:
```bash
mcp-proxy-cli /prompt/get simple-prompt
mcp-proxy-cli /prompt/get args-prompt '{"city":"San Francisco","state":"California"}'
```

### 8. Stop the Server

Gracefully stops the mcp-proxy-cli-server.

```bash
mcp-proxy-cli stop
```

## Workflow Best Practices

### 1. Discovery Workflow

Always discover available resources before using them:

```bash
# Step 1: Check available servers
mcp-proxy-cli /list/servers

# Step 2: List available tools
mcp-proxy-cli /list/tools

# Step 3: Call a tool
mcp-proxy-cli /tool/call <toolName> '<jsonInput>'
```

### 2. Server-Specific Operations

If you know which server has the resource you need:

```bash
# Target a specific server for better performance
mcp-proxy-cli /list/tools --server everything
mcp-proxy-cli /tool/call echo '{"message":"test"}' --server everything
```

### 3. Error Handling

Common errors and solutions:

- **"Cannot connect to mcp-proxy-cli-server"**: Start the server with `mcp-proxy-cli-server start ./config.json`
- **"Invalid JSON input"**: Check that your JSON is properly formatted and quoted
- **Tool not found**: Use `/list/tools` to verify the tool name and availability

## Configuration

The server supports both Cursor and VS Code Copilot MCP configuration formats.

### Cursor Format

```json
{
  "mcpServers": {
    "server-name": {
      "type": "local",
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-everything"],
      "tools": ["*"],
      "env": {}
    }
  }
}
```

### VS Code Copilot Format

```json
{
  "servers": {
    "server-name": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-everything"],
      "env": {}
    }
  }
}
```

**Configuration Options**:
- **type**: Server type: `"local"`, `"stdio"`, `"http"`, `"sse"` (default: `"stdio"` for Copilot format)
- **command**: The command to run (e.g., `"npx"`, `"python"`, `"node"`)
- **args**: Array of command-line arguments
- **tools**: Array of tool names to expose, or `["*"]` for all tools (Cursor format only)
- **env**: Environment variables to pass to the server process
- **url**: Server URL (required for `"http"` or `"sse"` types)
- **headers**: HTTP headers (for `"http"` or `"sse"` types)

**See**: [MCP_CONFIG_SCHEMAS.md](../../../MCP_CONFIG_SCHEMAS.md) for complete documentation on both formats

## Important Reminders

1. **Always use mcp-proxy-cli**: Never attempt to access MCP directly in this environment
2. **Check server status first**: Use `/list/servers` to ensure the server is running
3. **Quote JSON properly**: Use single quotes around JSON arguments to avoid shell issues
4. **Use discovery commands**: Always list available resources before attempting to use them
5. **Server-specific flag**: Use `--server` flag when you know which server has the resource for better performance

## Troubleshooting

If commands fail:

1. Verify the server is running: `mcp-proxy-cli /list/servers`
2. Check the MCP_PROXY_SERVER environment variable is set
3. Verify JSON input is properly formatted
4. Use the `--server` flag to target a specific server if auto-detection fails
5. Check the server logs for detailed error messages

## Example Usage Session

```bash
# Start the server (in a separate terminal)
mcp-proxy-cli-server start ./config.json

# Set environment variable
export MCP_PROXY_SERVER=3456

# Verify server is running
mcp-proxy-cli /list/servers

# Discover available tools
mcp-proxy-cli /list/tools

# Call a tool
mcp-proxy-cli /tool/call echo '{"message":"Hello from MCP!"}'

# List resources
mcp-proxy-cli /list/resources

# Read a resource
mcp-proxy-cli /resource/read "demo://resource/static/document/features.md"

# When done, stop the server
mcp-proxy-cli stop
```

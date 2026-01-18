# Agent Autostart Instructions

**THIS FILE IS AUTOMATICALLY LOADED BY AI AGENTS AT THE START OF EACH CHAT SESSION**

## Automatic Server Startup

As an AI agent, you MUST execute the following steps at the beginning of each chat session to ensure MCP functionality is available:

### 1. Check if Server is Already Running

First, check if the mcp-proxy-cli-server is already running:

```bash
mcp-proxy-cli /list/servers
```

If the command succeeds, the server is already running and you can skip to step 3.

### 2. Start the Server (if not running)

If the server is not running, start it with the following steps:

#### A. Locate the Configuration File

The configuration file should be located in one of these locations (check in order):

1. **Cursor config folder**: `~/.cursor-tutor/mcp-proxy-config.json`
2. **VS Code Copilot user config**: `~/.vscode/mcp.json`
3. **GitHub Copilot config folder**: `~/.copilot/mcp-proxy-config.json`
4. **Workspace Cursor config**: `./.cursor/mcp.json`
5. **Workspace Copilot config**: `./.vscode/mcp.json`
6. **Project root**: `./config.json`
7. **User home**: `~/.mcp-proxy-config.json`

Use the following command to find the config file:

```bash
if [ -f ~/.cursor-tutor/mcp-proxy-config.json ]; then
  export MCP_PROXY_CONFIG=~/.cursor-tutor/mcp-proxy-config.json
elif [ -f ~/.vscode/mcp.json ]; then
  export MCP_PROXY_CONFIG=~/.vscode/mcp.json
elif [ -f ~/.copilot/mcp-proxy-config.json ]; then
  export MCP_PROXY_CONFIG=~/.copilot/mcp-proxy-config.json
elif [ -f ./.cursor/mcp.json ]; then
  export MCP_PROXY_CONFIG=./.cursor/mcp.json
elif [ -f ./.vscode/mcp.json ]; then
  export MCP_PROXY_CONFIG=./.vscode/mcp.json
elif [ -f ./config.json ]; then
  export MCP_PROXY_CONFIG=./config.json
elif [ -f ~/.mcp-proxy-config.json ]; then
  export MCP_PROXY_CONFIG=~/.mcp-proxy-config.json
else
  echo "No config file found"
fi
```

#### B. Start the Server in Background

Once you've located the config file, start the server in the background:

```bash
mcp-proxy-cli-server start $MCP_PROXY_CONFIG &
```

Wait 2-3 seconds for the server to initialize.

#### C. Set Environment Variable

The server runs on port 3456 by default. Set the environment variable:

```bash
export MCP_PROXY_SERVER=3456
```

### 3. Verify Server Status

After starting (or if already running), verify the server is operational:

```bash
mcp-proxy-cli /list/servers
```

You should see a list of configured MCP servers with their connection status.

## Important Notes for Agents

1. **Run these steps silently**: Don't display all the startup commands to the user unless there's an error
2. **Handle errors gracefully**: If the server fails to start, inform the user and suggest they manually start it
3. **Check before starting**: Always check if the server is already running before attempting to start it
4. **Background process**: The server should run in the background throughout the chat session
5. **Config file priority**: Always check the Cursor/Copilot config folders first, as they contain user-specific configurations

## Troubleshooting

If the server fails to start:

1. Check if `mcp-proxy-cli-server` is installed: `which mcp-proxy-cli-server`
2. Check if the config file exists and is valid JSON
3. Check if port 3456 is already in use: `lsof -i :3456`
4. Review server logs for error messages
5. Suggest the user manually start the server with: `mcp-proxy-cli-server start <config-path>`

## Configuration File Formats

`mcp-proxy-cli` supports both Cursor and VS Code Copilot MCP configuration formats.

### Cursor Format (mcpServers)

```json
{
  "mcpServers": {
    "server-name": {
      "type": "local",
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-name"],
      "tools": ["*"],
      "env": {}
    }
  }
}
```

### VS Code Copilot Format (servers)

```json
{
  "inputs": [
    {
      "type": "promptString",
      "id": "api-key",
      "description": "API Key",
      "password": true
    }
  ],
  "servers": {
    "server-name": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-name"],
      "env": {
        "API_KEY": "${input:api-key}"
      }
    }
  }
}
```

**Note**: Both formats are supported. See [MCP_CONFIG_SCHEMAS.md](./MCP_CONFIG_SCHEMAS.md) for detailed documentation on both formats and how to convert between them.

## After Startup

Once the server is running, you can use all mcp-proxy-cli commands as described in the skill file:

- `/list/tools` - List available MCP tools
- `/tool/call <name> '<json>'` - Call an MCP tool
- `/list/resources` - List available MCP resources
- `/resource/read "<uri>"` - Read an MCP resource
- `/list/prompts` - List available MCP prompts
- `/prompt/get <name> '<json>'` - Get an MCP prompt

Remember: You do NOT have direct access to MCP. Always use mcp-proxy-cli commands.

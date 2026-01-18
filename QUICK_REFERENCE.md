# mcp-proxy-cli Quick Reference

## Installation

```bash
npm install -g mcp-proxy-cli
```

## Server Commands

```bash
# Start server
mcp-proxy-cli-server start ./config.json

# Start with custom port
mcp-proxy-cli-server start ./config.json --port 8080
```

## Environment Setup

```bash
export MCP_PROXY_SERVER=3456
```

## CLI Commands

### List Commands

```bash
# List all servers
mcp-proxy-cli /list/servers

# List all tools
mcp-proxy-cli /list/tools

# List tools from specific server
mcp-proxy-cli /list/tools --server myserver

# List all resources
mcp-proxy-cli /list/resources

# List resources from specific server
mcp-proxy-cli /list/resources --server myserver

# List all prompts
mcp-proxy-cli /list/prompts

# List prompts from specific server
mcp-proxy-cli /list/prompts --server myserver
```

### Tool Operations

```bash
# Call a tool (auto-detect server)
mcp-proxy-cli /tool/call echo '{"message":"Hello"}'

# Call a tool on specific server
mcp-proxy-cli /tool/call echo '{"message":"Hello"}' --server myserver
```

### Resource Operations

```bash
# Read a resource
mcp-proxy-cli /resource/read "resource://uri"

# Read from specific server
mcp-proxy-cli /resource/read "resource://uri" --server myserver
```

### Prompt Operations

```bash
# Get prompt without arguments
mcp-proxy-cli /prompt/get myPrompt

# Get prompt with arguments
mcp-proxy-cli /prompt/get myPrompt '{"arg1":"value1"}'

# Get from specific server
mcp-proxy-cli /prompt/get myPrompt '{}' --server myserver
```

### Server Control

```bash
# Stop the server
mcp-proxy-cli stop
```

## Configuration Formats

### Cursor Format (`config.json` or `.cursor/mcp.json`)

```json
{
  "mcpServers": {
    "myserver": {
      "type": "local",
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-name"],
      "tools": ["*"],
      "env": {}
    }
  }
}
```

### VS Code Copilot Format (`.vscode/mcp.json`)

```json
{
  "servers": {
    "myserver": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-name"]
    }
  }
}
```

## Configuration Locations (Priority Order)

1. `~/.cursor-tutor/mcp-proxy-config.json`
2. `~/.vscode/mcp.json`
3. `~/.copilot/mcp-proxy-config.json`
4. `./.cursor/mcp.json`
5. `./.vscode/mcp.json`
6. `./config.json`
7. `~/.mcp-proxy-config.json`

## Common Server Types

### Local/Stdio Server

```json
{
  "type": "local",
  "command": "npx",
  "args": ["-y", "server-package"]
}
```

### HTTP Server

```json
{
  "type": "http",
  "url": "https://api.example.com/mcp"
}
```

### Server with Environment Variables

```json
{
  "command": "python",
  "args": ["-m", "my_server"],
  "env": {
    "API_KEY": "your-key"
  }
}
```

## Troubleshooting

### Server won't connect

```bash
# Check if server is running
ps aux | grep mcp-proxy-cli-server

# Check port
lsof -i :3456

# Restart server
mcp-proxy-cli stop
mcp-proxy-cli-server start ./config.json
```

### Config not found

```bash
# Check all locations
ls -la ~/.cursor-tutor/mcp-proxy-config.json
ls -la ~/.vscode/mcp.json
ls -la ./.cursor/mcp.json
ls -la ./config.json
```

### Tool not working

```bash
# List tools to verify name
mcp-proxy-cli /list/tools

# Try with specific server
mcp-proxy-cli /tool/call toolname '{}' --server myserver
```

## Common Examples

### Simple Echo Test

```bash
mcp-proxy-cli /tool/call echo '{"message":"test"}'
```

### Read a File (with filesystem server)

```bash
mcp-proxy-cli /resource/read "file:///path/to/file.txt"
```

### Get GitHub Issues (with GitHub server)

```bash
mcp-proxy-cli /tool/call list_issues '{"repo":"owner/repo"}'
```

## Tips

- Always quote JSON arguments with single quotes
- Use `--server` flag when you know which server has the tool
- Check server status with `/list/servers` before other operations
- Environment variable `MCP_PROXY_SERVER` defaults to 3456

## More Information

- Full documentation: See README.md
- Setup guide: See SETUP_GUIDE.md
- Schema reference: See MCP_CONFIG_SCHEMAS.md

# Quick Start Guide

## 1. Install Dependencies
```bash
npm install
npm run build
```

## 2. Create Configuration File
Create a `config.json` file:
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

## 3. Start the Server
In one terminal:
```bash
./dist/server/index.js start ./config.json
```

Or in development mode:
```bash
npm run dev:server start ./config.json
```

The server will print:
```
✓ Server running at http://localhost:3456
  Set MCP_PROXY_SERVER environment variable: export MCP_PROXY_SERVER=3456
```

## 4. Use the CLI
In another terminal, set the environment variable:
```bash
export MCP_PROXY_SERVER=3456
```

Then run commands:

### List all servers
```bash
./dist/cli/index.js /list/servers
```

### List all tools
```bash
./dist/cli/index.js /list/tools
```

### Call a tool
```bash
./dist/cli/index.js /tool/call echo '{"message":"Hello, World!"}'
```

### Stop the server
```bash
./dist/cli/index.js stop
```

## Development Mode
Use npm scripts for development:
```bash
# Terminal 1
npm run dev:server start ./config.json

# Terminal 2
export MCP_PROXY_SERVER=3456
npm run dev:cli /list/servers
npm run dev:cli /list/tools
npm run dev:cli /tool/call echo '{"message":"test"}'
npm run dev:cli stop
```

## Global Installation (Optional)
Install globally to use from anywhere:
```bash
npm install -g .
```

Then use directly:
```bash
mcp-proxy-cli-server start ./config.json
mcp-proxy-cli /list/servers
```

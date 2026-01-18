# Setting Up MCP Configuration for Cursor and VS Code Copilot

This guide walks you through setting up MCP server configurations for both Cursor and VS Code Copilot.

## Quick Setup

### Option 1: Cursor IDE

1. **Create User-Level Config**:
   ```bash
   mkdir -p ~/.cursor-tutor
   cat > ~/.cursor-tutor/mcp-proxy-config.json << 'EOF'
   {
     "mcpServers": {
       "filesystem": {
         "type": "local",
         "command": "npx",
         "args": ["-y", "@modelcontextprotocol/server-filesystem", "."],
         "tools": ["*"],
         "env": {}
       }
     }
   }
   EOF
   ```

2. **Or Create Workspace Config**:
   ```bash
   mkdir -p .cursor
   cp config.cursor.example.json .cursor/mcp.json
   ```

3. **Start mcp-proxy-cli server**:
   ```bash
   mcp-proxy-cli-server start ~/.cursor-tutor/mcp-proxy-config.json
   ```

### Option 2: VS Code with Copilot

1. **Create User-Level Config**:
   ```bash
   mkdir -p ~/.vscode
   cat > ~/.vscode/mcp.json << 'EOF'
   {
     "servers": {
       "filesystem": {
         "command": "npx",
         "args": ["-y", "@modelcontextprotocol/server-filesystem", "${workspaceFolder}"]
       }
     }
   }
   EOF
   ```

2. **Or Create Workspace Config**:
   ```bash
   mkdir -p .vscode
   cp config.copilot.example.json .vscode/mcp.json
   ```

3. **Start mcp-proxy-cli server**:
   ```bash
   mcp-proxy-cli-server start ~/.vscode/mcp.json
   ```

## Configuration Locations

### Cursor IDE

| Scope     | Location                                  | Description                    |
|-----------|-------------------------------------------|--------------------------------|
| User      | `~/.cursor-tutor/mcp-proxy-config.json`   | Global config for all projects |
| Workspace | `./.cursor/mcp.json`                      | Project-specific config        |

### VS Code Copilot

| Scope     | Location                | Description                    |
|-----------|-------------------------|--------------------------------|
| User      | `~/.vscode/mcp.json`    | Global config for all projects |
| Workspace | `./.vscode/mcp.json`    | Project-specific config        |
| Remote    | Via Settings Sync       | Synced across devices          |

### Alternative Locations

`mcp-proxy-cli` also checks these locations:

- `~/.copilot/mcp-proxy-config.json`
- `./config.json` (project root)
- `~/.mcp-proxy-config.json`

## Common Configuration Examples

### 1. Local Stdio Server (Most Common)

**Cursor:**
```json
{
  "mcpServers": {
    "filesystem": {
      "type": "local",
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "/path/to/dir"],
      "tools": ["*"],
      "env": {}
    }
  }
}
```

**Copilot:**
```json
{
  "servers": {
    "filesystem": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "${workspaceFolder}"]
    }
  }
}
```

### 2. Remote HTTP Server

**Cursor:**
```json
{
  "mcpServers": {
    "github": {
      "type": "http",
      "url": "https://api.githubcopilot.com/mcp",
      "tools": ["*"]
    }
  }
}
```

**Copilot:**
```json
{
  "servers": {
    "github": {
      "type": "http",
      "url": "https://api.githubcopilot.com/mcp"
    }
  }
}
```

### 3. Server with Environment Variables

**Cursor:**
```json
{
  "mcpServers": {
    "database": {
      "type": "local",
      "command": "python",
      "args": ["-m", "mcp_server_postgres"],
      "tools": ["*"],
      "env": {
        "DB_HOST": "localhost",
        "DB_PORT": "5432",
        "DB_NAME": "mydb"
      }
    }
  }
}
```

**Copilot:**
```json
{
  "servers": {
    "database": {
      "command": "python",
      "args": ["-m", "mcp_server_postgres"],
      "env": {
        "DB_HOST": "localhost",
        "DB_PORT": "5432",
        "DB_NAME": "mydb"
      }
    }
  }
}
```

### 4. Server with Sensitive Data (Copilot Only)

**Copilot with Input Variables:**
```json
{
  "inputs": [
    {
      "type": "promptString",
      "id": "db-password",
      "description": "Database Password",
      "password": true
    }
  ],
  "servers": {
    "database": {
      "command": "python",
      "args": ["-m", "mcp_server_postgres"],
      "env": {
        "DB_PASSWORD": "${input:db-password}"
      }
    }
  }
}
```

**Copilot with Environment File:**
```json
{
  "servers": {
    "database": {
      "command": "python",
      "args": ["-m", "mcp_server_postgres"],
      "envFile": "${workspaceFolder}/.env"
    }
  }
}
```

For Cursor, use a separate `.env` file and load it manually or use environment variables.

## Starting the mcp-proxy-cli Server

### Manual Start

```bash
# With explicit config path
mcp-proxy-cli-server start /path/to/config.json

# With custom port
mcp-proxy-cli-server start /path/to/config.json --port 8080

# Set environment variable
export MCP_PROXY_SERVER=3456
```

### Auto-Start (Via AGENTS.md)

The `AGENTS.md` file contains instructions for AI agents to automatically start the server. The agent will:

1. Check if server is running
2. Search for config in standard locations
3. Start server if needed
4. Set environment variables

See [AGENTS.md](./AGENTS.md) for details.

## Verifying Configuration

### Check if Server is Running

```bash
mcp-proxy-cli /list/servers
```

Expected output:
```
Configured MCP Servers:
======================

✓ filesystem (connected)
  Command: npx
  Args: ["-y","@modelcontextprotocol/server-filesystem","."]
  Tools: ["*"]
```

### List Available Tools

```bash
mcp-proxy-cli /list/tools
```

### Test Tool Invocation

```bash
mcp-proxy-cli /tool/call echo '{"message":"Hello MCP!"}'
```

## Troubleshooting

### Issue: Server won't start

**Check:**
1. Config file exists and is valid JSON
2. Commands (npx, python, etc.) are in PATH
3. Port 3456 is not in use: `lsof -i :3456`

### Issue: Tools not showing up

**Solution:**
1. Stop the server: `mcp-proxy-cli stop`
2. Clear cache (if implemented)
3. Restart server: `mcp-proxy-cli-server start <config-path>`

### Issue: "Cannot connect to mcp-proxy-cli-server"

**Solution:**
```bash
# Check if server is running
ps aux | grep mcp-proxy-cli-server

# Start server
mcp-proxy-cli-server start ./config.json

# Set environment variable
export MCP_PROXY_SERVER=3456
```

### Issue: Config not found

**Solution:**
Check locations in priority order:
```bash
ls -la ~/.cursor-tutor/mcp-proxy-config.json
ls -la ~/.vscode/mcp.json
ls -la ~/.copilot/mcp-proxy-config.json
ls -la ./.cursor/mcp.json
ls -la ./.vscode/mcp.json
ls -la ./config.json
ls -la ~/.mcp-proxy-config.json
```

## Migration Between Formats

### Cursor → Copilot

Use the conversion script (if available) or manually:

1. Rename `mcpServers` to `servers`
2. Remove `tools` field
3. Add `inputs` section for sensitive data
4. Update `type: "local"` to default (remove type)

### Copilot → Cursor

1. Rename `servers` to `mcpServers`
2. Add `tools: ["*"]` to each server
3. Remove `inputs` section
4. Add explicit `type: "local"` for stdio servers
5. Replace `${input:*}` variables with actual values or environment variables

## Best Practices

1. **Use workspace configs** for project-specific servers
2. **Use user configs** for commonly used servers
3. **Don't commit secrets** - Use input variables or .env files
4. **Use descriptive names** - camelCase, no spaces
5. **Test each server** after adding it
6. **Document custom servers** in README or separate docs

## Example Complete Setups

### Web Development Setup (Cursor)

```json
{
  "mcpServers": {
    "filesystem": {
      "type": "local",
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "."],
      "tools": ["*"],
      "env": {}
    },
    "github": {
      "type": "http",
      "url": "https://api.githubcopilot.com/mcp",
      "tools": ["*"]
    },
    "playwright": {
      "type": "local",
      "command": "npx",
      "args": ["-y", "@microsoft/mcp-server-playwright"],
      "tools": ["*"],
      "env": {}
    }
  }
}
```

### Data Science Setup (Copilot)

```json
{
  "inputs": [
    {
      "type": "promptString",
      "id": "db-password",
      "description": "PostgreSQL Password",
      "password": true
    }
  ],
  "servers": {
    "filesystem": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "${workspaceFolder}"]
    },
    "postgres": {
      "command": "python",
      "args": ["-m", "mcp_server_postgres"],
      "env": {
        "DB_HOST": "localhost",
        "DB_USER": "analyst",
        "DB_PASSWORD": "${input:db-password}",
        "DB_NAME": "analytics"
      }
    },
    "memory": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-memory"]
    }
  }
}
```

## Resources

- [Full Schema Documentation](./MCP_CONFIG_SCHEMAS.md)
- [Agent Auto-start Guide](./AGENTS.md)
- [mcp-proxy-cli README](./README.md)
- [Cursor Skills Documentation](https://cursor.com/docs/context/skills)
- [VS Code MCP Documentation](https://code.visualstudio.com/docs/copilot/customization/mcp-servers)

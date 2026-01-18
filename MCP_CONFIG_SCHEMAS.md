# MCP Configuration Schemas

This document describes the supported MCP configuration formats for both Cursor and VS Code Copilot.

## Overview

`mcp-proxy-cli` supports multiple MCP configuration formats to ensure compatibility with various AI coding assistants:

1. **Cursor Format** - Used by Cursor IDE
2. **VS Code Copilot Format** - Used by GitHub Copilot in VS Code

## Cursor MCP Configuration Format

### File Location

- **User-level**: `~/.cursor-tutor/mcp-proxy-config.json`
- **Workspace-level**: `./.cursor/mcp.json` or `./config.json`

### Schema Structure

```json
{
  "mcpServers": {
    "server-name": {
      "type": "local" | "stdio" | "http" | "sse",
      "command": "string",
      "args": ["string"],
      "tools": ["*"] | ["tool-name"],
      "env": {}
    }
  }
}
```

### Server Types

#### Local/Stdio Servers

```json
{
  "mcpServers": {
    "everything": {
      "type": "local",
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-everything"],
      "tools": ["*"],
      "env": {
        "API_KEY": "your-key-here"
      }
    }
  }
}
```

#### HTTP/SSE Servers

```json
{
  "mcpServers": {
    "remote-server": {
      "type": "http",
      "url": "https://api.example.com/mcp",
      "headers": {
        "Authorization": "Bearer token"
      }
    }
  }
}
```

### Field Descriptions

| Field   | Required | Type              | Description                                    |
|---------|----------|-------------------|------------------------------------------------|
| type    | Yes      | string            | Server connection type: local, stdio, http, sse|
| command | Conditional | string         | Command to start server (required for local/stdio) |
| args    | No       | string[]          | Command-line arguments                         |
| tools   | No       | string[]          | Array of tool names or ["*"] for all          |
| env     | No       | object            | Environment variables                          |
| url     | Conditional | string         | Server URL (required for http/sse)            |
| headers | No       | object            | HTTP headers (for http/sse)                   |

## VS Code Copilot MCP Configuration Format

### File Location

- **User-level**: `~/.vscode/mcp.json` or via Settings UI
- **Workspace-level**: `./.vscode/mcp.json`
- **Remote**: Access via **MCP: Open Remote User Configuration**

### Schema Structure

```json
{
  "inputs": [
    {
      "type": "promptString",
      "id": "variable-id",
      "description": "User-friendly prompt text",
      "password": false
    }
  ],
  "servers": {
    "server-name": {
      "type": "stdio" | "http" | "sse",
      "command": "string",
      "args": ["string"],
      "env": {},
      "envFile": "string",
      "url": "string",
      "headers": {}
    }
  }
}
```

### Stdio Server Example

```json
{
  "servers": {
    "memory": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-memory"]
    }
  }
}
```

### HTTP Server Example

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

### Server with Input Variables

```json
{
  "inputs": [
    {
      "type": "promptString",
      "id": "api-key",
      "description": "GitHub Personal Access Token",
      "password": true
    }
  ],
  "servers": {
    "github": {
      "type": "http",
      "url": "https://api.github.com/mcp",
      "headers": {
        "Authorization": "Bearer ${input:api-key}"
      }
    }
  }
}
```

### Server with Environment File

```json
{
  "servers": {
    "database": {
      "command": "python",
      "args": ["server.py"],
      "envFile": "${workspaceFolder}/.env"
    }
  }
}
```

### Field Descriptions

| Field   | Required | Type              | Description                                    |
|---------|----------|-------------------|------------------------------------------------|
| type    | Conditional | string         | Server type: stdio, http, sse (default: stdio)|
| command | Conditional | string         | Command to start server (required for stdio) |
| args    | No       | string[]          | Command-line arguments                         |
| env     | No       | object            | Environment variables                          |
| envFile | No       | string            | Path to environment file                       |
| url     | Conditional | string         | Server URL (required for http/sse)            |
| headers | No       | object            | HTTP headers (for http/sse)                   |

### Input Variables

Input variables allow you to avoid hardcoding sensitive information:

| Field       | Required | Type    | Description                          |
|-------------|----------|---------|--------------------------------------|
| type        | Yes      | string  | Always "promptString"                |
| id          | Yes      | string  | Unique identifier                    |
| description | Yes      | string  | User-friendly prompt text            |
| password    | No       | boolean | Hide input (default: false)          |

Reference input variables using `${input:variable-id}` in server configuration.

### Predefined Variables

VS Code supports these predefined variables in configurations:

- `${workspaceFolder}` - Current workspace root path
- `${env:VARIABLE_NAME}` - Environment variable value
- `${input:variable-id}` - User-defined input variable

## Unified Configuration for mcp-proxy-cli

`mcp-proxy-cli` can read both formats. Here's how to create a unified configuration:

### Minimal Unified Config (config.json)

```json
{
  "mcpServers": {
    "server-name": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-name"],
      "env": {}
    }
  }
}
```

This format is compatible with the mcp-proxy-cli server and can be converted to either Cursor or Copilot format.

## Converting Between Formats

### Cursor to Copilot Format

**Cursor:**
```json
{
  "mcpServers": {
    "everything": {
      "type": "local",
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-everything"],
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
    "everything": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-everything"],
      "env": {}
    }
  }
}
```

**Changes:**
- Rename `mcpServers` to `servers`
- Remove `tools` field (Copilot manages tool selection in UI)
- Type defaults to "stdio" if not specified

### Copilot to Cursor Format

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

**Changes:**
- Rename `servers` to `mcpServers`
- Add `tools: ["*"]` to expose all tools

## Best Practices

### 1. Use Input Variables for Secrets

**Instead of:**
```json
{
  "servers": {
    "api": {
      "env": {
        "API_KEY": "sk-1234567890abcdef"
      }
    }
  }
}
```

**Use:**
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
    "api": {
      "env": {
        "API_KEY": "${input:api-key}"
      }
    }
  }
}
```

### 2. Use Environment Files

Store sensitive data in `.env` files and reference them:

```json
{
  "servers": {
    "database": {
      "command": "python",
      "args": ["server.py"],
      "envFile": "${workspaceFolder}/.env"
    }
  }
}
```

### 3. Use Descriptive Server Names

Use camelCase and descriptive names:
- ✅ `githubIntegration`, `databaseTools`, `fileSystem`
- ❌ `server1`, `my-server`, `test server`

### 4. Document Custom Servers

Add comments in a separate README or documentation file explaining:
- What each server does
- Required environment variables
- Setup instructions

## Configuration File Locations Priority

`mcp-proxy-cli` searches for configuration files in this order:

1. **User Cursor**: `~/.cursor-tutor/mcp-proxy-config.json`
2. **User Copilot**: `~/.vscode/mcp.json`
3. **User Copilot Alt**: `~/.copilot/mcp-proxy-config.json`
4. **Workspace Cursor**: `./.cursor/mcp.json`
5. **Workspace Copilot**: `./.vscode/mcp.json`
6. **Project Root**: `./config.json`
7. **User Home**: `~/.mcp-proxy-config.json`

## Example Complete Configurations

### Complete Cursor Config

```json
{
  "mcpServers": {
    "filesystem": {
      "type": "local",
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "/tmp"],
      "tools": ["*"],
      "env": {}
    },
    "github": {
      "type": "http",
      "url": "https://api.githubcopilot.com/mcp",
      "tools": ["*"]
    },
    "database": {
      "type": "local",
      "command": "python",
      "args": ["-m", "mcp_server_postgres"],
      "tools": ["query", "schema"],
      "env": {
        "DB_URL": "postgresql://localhost/mydb"
      }
    }
  }
}
```

### Complete Copilot Config

```json
{
  "inputs": [
    {
      "type": "promptString",
      "id": "github-token",
      "description": "GitHub Personal Access Token",
      "password": true
    },
    {
      "type": "promptString",
      "id": "db-url",
      "description": "Database Connection URL",
      "password": true
    }
  ],
  "servers": {
    "filesystem": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "/tmp"]
    },
    "github": {
      "type": "http",
      "url": "https://api.githubcopilot.com/mcp"
    },
    "database": {
      "command": "python",
      "args": ["-m", "mcp_server_postgres"],
      "env": {
        "DB_URL": "${input:db-url}"
      }
    }
  }
}
```

## See Also

- [Cursor MCP Documentation](https://cursor.com/docs/context/skills)
- [VS Code MCP Documentation](https://code.visualstudio.com/docs/copilot/customization/mcp-servers)
- [Model Context Protocol Specification](https://modelcontextprotocol.io/)

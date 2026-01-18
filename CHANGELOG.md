# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-01-18

### Added
- Initial release of mcp-proxy-cli
- Server-client architecture for MCP interactions
- Support for stdio/local MCP servers
- Support for HTTP and SSE remote MCP servers
- CLI commands:
  - `/list/servers` - List all configured servers
  - `/list/tools` - List available tools
  - `/tool/call` - Call MCP tools
  - `/list/resources` - List available resources
  - `/resource/read` - Read resource content
  - `/list/prompts` - List available prompts
  - `/prompt/get` - Get prompt with arguments
  - `stop` - Stop the server
- Cursor MCP configuration format support (`mcpServers`)
- VS Code Copilot MCP configuration format support (`servers`)
- Configuration file auto-discovery from multiple standard locations
- Agent Skills for Cursor IDE with automatic server startup
- Comprehensive documentation:
  - README.md with quick start
  - SETUP_GUIDE.md with step-by-step instructions
  - MCP_CONFIG_SCHEMAS.md with complete schema reference
  - AGENTS.md for AI agent auto-start
  - PUBLISHING.md for distribution guide
- Example configuration files for both Cursor and Copilot formats
- Support for environment variables in server configurations
- Optional server filtering with `--server` flag
- Server status indicators in output

### Security
- Environment variable support for sensitive data
- Multiple configuration file locations for flexibility
- No hardcoded credentials in examples

[Unreleased]: https://github.com/yourusername/mcp-proxy-cli/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/yourusername/mcp-proxy-cli/releases/tag/v0.1.0

You need to implement "mcp-proxy-cli". 

This tool is a MCP client in a CLI command. 

There are 2 main components: 
- mcp-proxy-cli-server which exposes these commands: 
- - start => to start the CLI server, read the config file (passed as param) with all the MCP servers and start all the relative clients. Once started it keeps running. If you kill the terminal, it will kill the server. 
- mcp-proxy-cli which is the client of this tool and exposes these commands: 
- - /list/servers which lists all the servers 
- - /list/tools which lists all the tools, it takes optionally a --server param to see all the tools exposed by a single server
- - /tool/call which takes as input the name of the tool and the JSON serialized input, it prints in console the serialized output of the MCP 

mcp-proxy-cli talks with mcp-proxy-cli-server. 
The main need to have 2 different commands is that MCP servers usually take some time to initialize and create a connection, and we don't want to initialize stuff every time I run mcp-proxy-cli as during a session I might call it tens of times

Use this tecnology while implementing: 
- Typescript
- TSX
- model context protocol typescript SDK 
- use yargs or commander.js for the CLI 
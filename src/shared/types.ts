// Configuration types matching the MCP standard format
export interface MCPServerConfig {
  type: "local"; // support for other types can be added later
  command: string;
  args: string[];
  tools?: string[]; // ["*"] for all tools, or specific tool names. If undefined, allows all tools
  env: Record<string, string>;
}

export interface Config {
  mcpServers: Record<string, MCPServerConfig>; // key is server name
}

// API Request/Response types
export interface ListServersResponse {
  servers: Array<{
    name: string;
    config: MCPServerConfig;
    status: "connected" | "connecting" | "error";
  }>;
}

export interface Tool {
  name: string;
  description?: string;
  inputSchema: Record<string, any>;
}

export interface ListToolsResponse {
  tools: Tool[];
}

export interface CallToolRequest {
  toolName: string;
  input: Record<string, any>;
  server?: string; // optional server name, required if multiple servers have the same tool
}

export interface CallToolResponse {
  content: Array<{
    type: string;
    text?: string;
    [key: string]: any;
  }>;
  isError?: boolean;
}

// Resource types
export interface Resource {
  uri: string;
  name: string;
  description?: string;
  mimeType?: string;
}

export interface ListResourcesResponse {
  resources: Resource[];
}

export interface ReadResourceRequest {
  uri: string;
  server?: string;
}

export interface ReadResourceResponse {
  contents: Array<{
    uri: string;
    mimeType?: string;
    text?: string;
    blob?: string;
    [key: string]: any;
  }>;
}

// Prompt types
export interface Prompt {
  name: string;
  description?: string;
  arguments?: Array<{
    name: string;
    description?: string;
    required?: boolean;
  }>;
}

export interface ListPromptsResponse {
  prompts: Prompt[];
}

export interface GetPromptRequest {
  promptName: string;
  arguments?: Record<string, string>;
  server?: string;
}

export interface GetPromptResponse {
  description?: string;
  messages: Array<{
    role: "user" | "assistant";
    content: {
      type: string;
      text?: string;
      [key: string]: any;
    };
  }>;
}

export interface ErrorResponse {
  error: string;
  details?: string;
}

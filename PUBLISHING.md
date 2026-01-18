# Publishing mcp-proxy-cli

This guide covers how to publish and distribute mcp-proxy-cli to others.

## Publishing Overview

There are multiple ways to share mcp-proxy-cli:

1. **NPM Package** - Publish to npm registry for easy installation
2. **GitHub Repository** - Share source code and documentation
3. **Agent Skills Distribution** - Share Cursor/Copilot skills separately
4. **Docker Image** (Optional) - Containerized distribution

## 1. Publishing to NPM

### Pre-Publication Checklist

Before publishing to npm, complete these steps:

#### A. Update package.json

```bash
# Edit package.json
```

Ensure these fields are set:

```json
{
  "name": "mcp-proxy-cli",
  "version": "0.1.0",
  "description": "CLI tool with server-client architecture for interacting with multiple MCP servers",
  "author": "Your Name <your.email@example.com>",
  "license": "MIT",
  "keywords": [
    "mcp",
    "model-context-protocol",
    "cli",
    "proxy",
    "ai",
    "cursor",
    "copilot",
    "vscode"
  ],
  "repository": {
    "type": "git",
    "url": "https://github.com/yourusername/mcp-proxy-cli.git"
  },
  "bugs": {
    "url": "https://github.com/yourusername/mcp-proxy-cli/issues"
  },
  "homepage": "https://github.com/yourusername/mcp-proxy-cli#readme",
  "files": [
    "dist",
    "README.md",
    "LICENSE",
    "config.*.example.json",
    "MCP_CONFIG_SCHEMAS.md",
    "SETUP_GUIDE.md"
  ]
}
```

#### B. Add LICENSE file

```bash
cat > LICENSE << 'EOF'
MIT License

Copyright (c) 2026 [Your Name]

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
EOF
```

#### C. Create .npmignore

```bash
cat > .npmignore << 'EOF'
# Source files
src/
*.ts
!*.d.ts
tsconfig.json

# Development files
node_modules/
.cursor/
.vscode/
*.log

# Documentation not needed in package
PRD.md
IMPLEMENTATION_SUMMARY.md
MCP_FEATURES.md
QUICKSTART.md
.cursor/plans/

# Git files
.git/
.gitignore

# Environment
.env
.env.*

# OS files
.DS_Store
Thumbs.db
EOF
```

#### D. Build the project

```bash
npm run build
```

#### E. Test the package locally

```bash
# Test local installation
npm pack
npm install -g ./mcp-proxy-cli-0.1.0.tgz

# Verify commands work
mcp-proxy-cli --version
mcp-proxy-cli-server --help

# Cleanup
npm uninstall -g mcp-proxy-cli
rm mcp-proxy-cli-0.1.0.tgz
```

### Publishing Steps

#### 1. Create npm account (if needed)

```bash
npm adduser
```

Or sign up at https://www.npmjs.com/signup

#### 2. Login to npm

```bash
npm login
```

#### 3. Publish the package

```bash
# For first release
npm publish

# For scoped package (recommended for personal projects)
npm publish --access public
```

#### 4. Verify publication

Visit: https://www.npmjs.com/package/mcp-proxy-cli

### Version Updates

For subsequent releases:

```bash
# Patch release (0.1.0 -> 0.1.1) - bug fixes
npm version patch

# Minor release (0.1.0 -> 0.2.0) - new features
npm version minor

# Major release (0.1.0 -> 1.0.0) - breaking changes
npm version major

# Publish the new version
npm publish
```

## 2. GitHub Repository Setup

### A. Initialize Git Repository

```bash
# If not already initialized
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: mcp-proxy-cli"
```

### B. Create GitHub Repository

1. Go to https://github.com/new
2. Create repository named `mcp-proxy-cli`
3. Don't initialize with README (you already have one)

### C. Push to GitHub

```bash
# Add remote
git remote add origin https://github.com/yourusername/mcp-proxy-cli.git

# Push code
git branch -M main
git push -u origin main
```

### D. Add GitHub Topics

In your GitHub repository settings, add topics:
- `mcp`
- `model-context-protocol`
- `cli`
- `cursor`
- `copilot`
- `vscode`
- `ai-tools`

### E. Enable GitHub Pages (Optional)

For documentation hosting:

1. Go to repository Settings → Pages
2. Select source: Deploy from a branch
3. Choose `main` branch and `/docs` folder
4. Create docs folder with documentation

## 3. Distributing Agent Skills

### Option A: Include in Repository

The skills are already in `.cursor/skills/` - users can clone and use them.

### Option B: Separate Skills Repository

Create a dedicated repository for just the skill:

```bash
mkdir mcp-proxy-cli-skills
cd mcp-proxy-cli-skills

# Copy skill file
mkdir -p cursor-skills/mcp-proxy-cli
cp ../.cursor/skills/mcp-proxy-cli/SKILL.md cursor-skills/mcp-proxy-cli/

# Create README
cat > README.md << 'EOF'
# mcp-proxy-cli Cursor Skill

Agent skill for using mcp-proxy-cli in Cursor IDE.

## Installation

### Option 1: Manual Installation

1. Copy the skill folder to your project:
   ```bash
   cp -r cursor-skills/mcp-proxy-cli .cursor/skills/
   ```

### Option 2: Global Installation

1. Copy to your user skills directory:
   ```bash
   cp -r cursor-skills/mcp-proxy-cli ~/.cursor/skills/
   ```

## Usage

The skill will be automatically discovered by Cursor and made available to AI agents.

See the main [mcp-proxy-cli](https://github.com/yourusername/mcp-proxy-cli) repository for full documentation.
EOF

# Publish to GitHub
git init
git add .
git commit -m "Initial commit: mcp-proxy-cli skills"
git remote add origin https://github.com/yourusername/mcp-proxy-cli-skills.git
git push -u origin main
```

### Option C: Publish to Cursor Skills Registry

Follow Cursor's documentation for submitting skills to their registry (when available).

## 4. Installation Instructions for Users

Add these to your README.md:

```markdown
## Installation

### Via npm (Recommended)

```bash
npm install -g mcp-proxy-cli
```

### Via npx (No installation)

```bash
npx mcp-proxy-cli /list/servers
```

### From Source

```bash
git clone https://github.com/yourusername/mcp-proxy-cli.git
cd mcp-proxy-cli
npm install
npm run build
npm link
```

## Quick Start

1. Create a configuration file:
   ```bash
   curl -o config.json https://raw.githubusercontent.com/yourusername/mcp-proxy-cli/main/config.cursor.example.json
   ```

2. Start the server:
   ```bash
   mcp-proxy-cli-server start ./config.json
   ```

3. Use the CLI:
   ```bash
   export MCP_PROXY_SERVER=3456
   mcp-proxy-cli /list/tools
   ```

## Installing the Cursor Skill

```bash
# Clone the repository
git clone https://github.com/yourusername/mcp-proxy-cli.git

# Copy skill to your project
mkdir -p .cursor/skills
cp -r mcp-proxy-cli/.cursor/skills/mcp-proxy-cli .cursor/skills/

# Or install globally
mkdir -p ~/.cursor/skills
cp -r mcp-proxy-cli/.cursor/skills/mcp-proxy-cli ~/.cursor/skills/
```
```

## 5. Create Release Notes

### A. GitHub Releases

1. Go to your repository
2. Click "Releases" → "Create a new release"
3. Tag version: `v0.1.0`
4. Release title: `v0.1.0 - Initial Release`
5. Description:

```markdown
## Features

- Server-client architecture for MCP interactions
- Support for multiple MCP servers simultaneously
- Commands for tools, resources, and prompts
- Compatible with Cursor and VS Code Copilot configurations
- Agent Skills for automatic server startup

## Installation

```bash
npm install -g mcp-proxy-cli
```

## Documentation

- [README](https://github.com/yourusername/mcp-proxy-cli#readme)
- [Setup Guide](./SETUP_GUIDE.md)
- [Configuration Schemas](./MCP_CONFIG_SCHEMAS.md)

## Breaking Changes

None (initial release)
```

### B. CHANGELOG.md

Create a changelog file:

```bash
cat > CHANGELOG.md << 'EOF'
# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2026-01-18

### Added
- Initial release
- Server-client architecture
- Support for stdio, HTTP, and SSE MCP servers
- Commands: /list/servers, /list/tools, /tool/call, /list/resources, /resource/read, /list/prompts, /prompt/get
- Cursor and VS Code Copilot configuration format support
- Agent Skills for automatic server startup
- Comprehensive documentation

### Security
- Environment variable support for sensitive data
- Config file location flexibility
EOF
```

## 6. Promote Your Package

### A. Submit to Directories

1. **MCP Server Registry** - If they have one, submit your tool
2. **Cursor Community** - Share in Cursor forums/Discord
3. **VS Code Marketplace** - Consider creating a VS Code extension wrapper

### B. Social Media

Share on:
- Twitter/X with hashtags: #MCP #Cursor #Copilot #AI
- Reddit: r/cursor, r/vscode, r/programming
- Dev.to or Medium blog post
- Hacker News (Show HN)

### C. Documentation Site (Optional)

Consider creating a documentation site with:
- GitHub Pages
- Vercel
- Netlify

## 7. Maintenance

### Keep it Updated

```bash
# Regular updates
npm update
npm audit fix

# Test before publishing
npm test
npm run build
```

### Monitor Issues

- Enable GitHub Issues
- Respond to user questions
- Accept pull requests
- Update documentation based on feedback

## 8. Optional Enhancements

### A. Add CI/CD

Create `.github/workflows/publish.yml`:

```yaml
name: Publish to NPM

on:
  release:
    types: [created]

jobs:
  publish:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
          registry-url: 'https://registry.npmjs.org'
      - run: npm ci
      - run: npm run build
      - run: npm publish
        env:
          NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}
```

### B. Add Tests

Create `tests/` directory and add unit tests before publishing.

### C. Add TypeScript Declarations

Ensure `.d.ts` files are generated and included in the package.

## Quick Publishing Checklist

- [ ] Update package.json (author, repository, keywords)
- [ ] Add LICENSE file
- [ ] Create .npmignore
- [ ] Build project (`npm run build`)
- [ ] Test locally (`npm pack` and test)
- [ ] Create GitHub repository
- [ ] Push code to GitHub
- [ ] Login to npm (`npm login`)
- [ ] Publish to npm (`npm publish`)
- [ ] Create GitHub release
- [ ] Add CHANGELOG.md
- [ ] Update README with installation instructions
- [ ] Share on social media/communities

## Support

After publishing, add these badges to your README:

```markdown
[![npm version](https://badge.fury.io/js/mcp-proxy-cli.svg)](https://www.npmjs.com/package/mcp-proxy-cli)
[![Downloads](https://img.shields.io/npm/dm/mcp-proxy-cli.svg)](https://www.npmjs.com/package/mcp-proxy-cli)
[![License](https://img.shields.io/npm/l/mcp-proxy-cli.svg)](https://github.com/yourusername/mcp-proxy-cli/blob/main/LICENSE)
```

## Need Help?

- [npm documentation](https://docs.npmjs.com/)
- [GitHub documentation](https://docs.github.com/)
- [Semantic Versioning](https://semver.org/)

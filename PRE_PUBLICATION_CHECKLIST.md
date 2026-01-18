# Pre-Publication Checklist

Use this checklist before publishing mcp-proxy-cli.

## ✅ Essential Steps

### 1. Update Package Metadata

- [ ] Update `author` field in `package.json` with your name/email
- [ ] Update repository URLs in `package.json` (replace `yourusername`)
- [ ] Verify `version` is correct (start with `0.1.0`)
- [ ] Check `description` is accurate
- [ ] Review `keywords` array

### 2. Legal & Licensing

- [ ] Review LICENSE file
- [ ] Add your name/organization to LICENSE copyright
- [ ] Ensure all dependencies are compatible licenses

### 3. Build & Test

- [ ] Run `npm install` to ensure dependencies resolve
- [ ] Run `npm run build` successfully
- [ ] Test compiled output: `node dist/server/index.js --help`
- [ ] Test compiled output: `node dist/cli/index.js --help`
- [ ] Create test config and verify server starts
- [ ] Test all CLI commands work

### 4. Documentation

- [ ] Update all `yourusername` placeholders in docs to actual username
- [ ] Review README.md for accuracy
- [ ] Check all links in documentation work
- [ ] Verify example configs are valid JSON
- [ ] Ensure CHANGELOG.md is up to date

### 5. Git Repository Setup

- [ ] Initialize git repository: `git init`
- [ ] Create `.gitignore` (already created)
- [ ] Add all files: `git add .`
- [ ] Create initial commit: `git commit -m "Initial commit"`
- [ ] Create GitHub repository
- [ ] Add remote: `git remote add origin <url>`
- [ ] Push to GitHub: `git push -u origin main`

### 6. GitHub Configuration

- [ ] Add repository description
- [ ] Add topics/tags: `mcp`, `cursor`, `copilot`, `cli`
- [ ] Enable Issues
- [ ] Enable Discussions (optional)
- [ ] Add repository social image (optional)

### 7. NPM Publication

- [ ] Create npm account (if needed): https://www.npmjs.com/signup
- [ ] Login to npm: `npm login`
- [ ] Test package locally: `npm pack` and install
- [ ] Publish to npm: `npm publish --access public`
- [ ] Verify on npm: https://www.npmjs.com/package/mcp-proxy-cli
- [ ] Test installation: `npm install -g mcp-proxy-cli`

### 8. Post-Publication

- [ ] Create GitHub release (v0.1.0)
- [ ] Add release notes from CHANGELOG.md
- [ ] Update README badges with actual npm link
- [ ] Test global installation works
- [ ] Share on social media/communities

## 🔍 Pre-Publication Testing

### Test 1: Local Package Test

```bash
# Create test package
npm pack

# Install locally
npm install -g ./mcp-proxy-cli-0.1.0.tgz

# Test commands
mcp-proxy-cli --version
mcp-proxy-cli-server --help

# Cleanup
npm uninstall -g mcp-proxy-cli
rm mcp-proxy-cli-0.1.0.tgz
```

### Test 2: Fresh Installation Test

```bash
# In a different directory
mkdir test-install
cd test-install

# Install from tarball
npm install -g /path/to/mcp-proxy-cli-0.1.0.tgz

# Create test config
cat > config.json << 'EOF'
{
  "mcpServers": {
    "test": {
      "type": "local",
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-memory"],
      "tools": ["*"],
      "env": {}
    }
  }
}
EOF

# Start server
mcp-proxy-cli-server start ./config.json &
sleep 3

# Test commands
export MCP_PROXY_SERVER=3456
mcp-proxy-cli /list/servers
mcp-proxy-cli /list/tools

# Cleanup
mcp-proxy-cli stop
cd ..
rm -rf test-install
```

### Test 3: Configuration Format Test

```bash
# Test Cursor format
mcp-proxy-cli-server start ./config.cursor.example.json &

# Test Copilot format
mcp-proxy-cli-server start ./config.copilot.example.json &
```

## 📋 File Checklist

Verify these files exist and are correct:

- [ ] `package.json` - metadata complete
- [ ] `LICENSE` - copyright updated
- [ ] `README.md` - URLs updated, badges added
- [ ] `CHANGELOG.md` - version 0.1.0 documented
- [ ] `.npmignore` - excludes dev files
- [ ] `.gitignore` - excludes build artifacts
- [ ] `PUBLISHING.md` - distribution guide
- [ ] `SETUP_GUIDE.md` - setup instructions
- [ ] `MCP_CONFIG_SCHEMAS.md` - schema docs
- [ ] `AGENTS.md` - agent instructions
- [ ] `QUICK_REFERENCE.md` - command reference
- [ ] `config.cursor.example.json` - valid JSON
- [ ] `config.copilot.example.json` - valid JSON
- [ ] `config.copilot-full.example.json` - valid JSON
- [ ] `.cursor/skills/mcp-proxy-cli/SKILL.md` - skill file
- [ ] `.github/workflows/ci.yml` - CI workflow
- [ ] `.github/workflows/publish.yml` - publish workflow

## ⚠️ Common Issues to Check

### Issue: "Cannot find module"
- [ ] Check `main` and `bin` paths in package.json
- [ ] Verify dist/ directory exists after build
- [ ] Ensure shebang (`#!/usr/bin/env node`) is in CLI files

### Issue: "Permission denied"
- [ ] Check file permissions: `chmod +x dist/cli/index.js`
- [ ] Check file permissions: `chmod +x dist/server/index.js`

### Issue: "npm publish" fails
- [ ] Package name not taken? Check: npm info mcp-proxy-cli
- [ ] Logged in? Run: npm whoami
- [ ] Use --access public for unscoped packages

### Issue: Links broken in docs
- [ ] Search for `yourusername` - should be replaced
- [ ] Search for `TODO` - should be completed
- [ ] Check all relative links work on GitHub

## 🚀 Quick Publish Commands

After completing checklist:

```bash
# Final build
npm run build

# Test build
node dist/server/index.js --help
node dist/cli/index.js --help

# Commit everything
git add .
git commit -m "Prepare for v0.1.0 release"
git push

# Publish to npm
npm publish --access public

# Create GitHub release
# (Do this manually on GitHub or use gh CLI)
gh release create v0.1.0 --title "v0.1.0 - Initial Release" --notes-file CHANGELOG.md
```

## 📢 Promotion Checklist

After publishing:

- [ ] Tweet/post about release
- [ ] Submit to MCP server registries (if they exist)
- [ ] Post on relevant Reddit communities (r/cursor, r/vscode)
- [ ] Write blog post or tutorial
- [ ] Share in Cursor Discord/community
- [ ] Add to Awesome MCP lists on GitHub
- [ ] Consider Dev.to or Medium article

## 🔄 Maintenance Plan

After initial release:

- [ ] Monitor GitHub issues
- [ ] Respond to community questions
- [ ] Plan feature roadmap
- [ ] Set up automated testing
- [ ] Consider adding code coverage
- [ ] Plan v0.2.0 features

---

## Notes

- Start with version 0.1.0 for initial release
- Use semantic versioning for updates
- Always test locally before publishing
- Keep CHANGELOG.md updated
- Respond to issues promptly

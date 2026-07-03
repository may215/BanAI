#!/usr/bin/env bash
set -euo pipefail

# BanAI Pre-Commit Secrets Scanner
# Detects hardcoded secrets, API keys, and credentials before they reach git.
# Install: ln -sf ../../scripts/pre-commit-secrets.sh .git/hooks/pre-commit

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${YELLOW}🔍 Scanning for secrets in staged changes...${NC}"

# Get staged files
STAGED=$(git diff --cached --name-only --diff-filter=ACM | grep -E '\.(ts|js|tsx|jsx|json|yaml|yml|env)$' | grep -v 'package-lock.json' | grep -v 'node_modules' || true)

if [ -z "$STAGED" ]; then
  echo -e "${GREEN}✅ No code files staged, skipping secrets check.${NC}"
  exit 0
fi

FAILED=0

# Pattern: high-entropy strings that look like API keys
# Looks for strings of 20+ alphanumeric/chars near keywords
git diff --cached -- "$STAGED" | grep -P '^\+' | grep -v '^+++' | grep -v '^\+import' | grep -v '^\+//' | grep -v '^\+#' | grep -v '^\+/\*' | grep -v '^\+\*' | grep -v 'process\.env' | grep -v 'example' | grep -iP '(key|token|secret|password|api[_-]?key)[^=]*=[^=]*["'"'"']?[A-Za-z0-9_-]{20,}' && {
  echo -e "${RED}❌ Possible hardcoded secret detected in staged changes!${NC}"
  echo -e "${RED}   Remove it or use environment variables instead.${NC}"
  FAILED=1
} || true

# Pattern: GEMINI_API_KEY, OPENAI_API_KEY, etc.
git diff --cached -- "$STAGED" | grep -P '^\+' | grep -v '^+++' | grep -iP '(GEMINI|OPENAI|ANTHROPIC|MISTRAL|CLAUDE|HUGGINGFACE|COHERE|REPLICATE|STABILITY|AZURE)_API_KEY\s*=\s*["'"'"'][A-Za-z0-9]{8,}' | grep -v 'process.env' | grep -v 'example' && {
  echo -e "${RED}❌ Hardcoded LLM API key detected! Use environment variables.${NC}"
  FAILED=1
} || true

if [ "$FAILED" = "1" ]; then
  echo ""
  echo -e "${RED}⛔ Commit blocked. Remove the secrets above or use --no-verify to bypass.${NC}"
  exit 1
else
  echo -e "${GREEN}✅ No secrets detected in staged changes.${NC}"
fi

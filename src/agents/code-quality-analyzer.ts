import { CODE_QUALITY_ANALYZER_PROMPT } from '../prompts/code-quality-analyzer.prompt.js';

export const codeQualityAnalyzer = {
  description: 'Finds concrete correctness, security, performance, and maintainability issues in changed code.',
  prompt: CODE_QUALITY_ANALYZER_PROMPT,
  model: 'inherit' as const,
  tools: [
    'Read',
    'Grep',
    'Glob',
    'Skill',
    'mcp__github__get_pull_request',
    'mcp__github__get_pull_request_files',
    'mcp__github__get_file_contents',
    'mcp__github__search_code'
  ]
};

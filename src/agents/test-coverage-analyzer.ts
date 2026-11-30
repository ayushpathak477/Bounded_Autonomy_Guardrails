import { TEST_COVERAGE_ANALYZER_PROMPT } from '../prompts/test-coverage-analyzer.prompt.js';

export const testCoverageAnalyzer = {
  description: 'Compares changed code with available tests and points out important gaps with concrete test ideas.',
  prompt: TEST_COVERAGE_ANALYZER_PROMPT,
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

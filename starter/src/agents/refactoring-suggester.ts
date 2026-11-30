import { REFACTORING_SUGGESTER_PROMPT } from '../prompts/refactoring-suggester.prompt.js';

export const refactoringSuggester = {
  description: 'Suggests small structural improvements that make code easier to read, maintain, or test.',
  prompt: REFACTORING_SUGGESTER_PROMPT,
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

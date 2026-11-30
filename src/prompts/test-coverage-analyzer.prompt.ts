export const TEST_COVERAGE_ANALYZER_PROMPT = `I need to know what parts of this code don't have tests. Look at all the functions and classes in the file. Check if there are test files for this code. If there are, compare them to see what's tested and what isn't.

For each untested function, class, branch, or edge case, include its location, priority (critical, high, medium, or low), why it matters, and a concrete test to add. Consider normal input as well as relevant error and boundary cases.

Return the file path, whether tests exist, the test file paths you found, the untested paths, an estimated coverage percentage from 0 to 100, and a short summary. Be clear that coverage is an estimate based on the files you can inspect.`;

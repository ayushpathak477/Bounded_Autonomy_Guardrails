export function buildOrchestratorPrompt(owner: string, repo: string, prNumber: number): string {
  return `Review pull request #${prNumber} in ${owner}/${repo}. First fetch its details and identify the changed files.

For every changed file, use all three agents:
- code-quality-analyzer: report concrete quality, security, performance, or correctness concerns.
- test-coverage-analyzer: identify meaningful test gaps and suggest tests.
- refactoring-suggester: offer focused improvements that preserve behavior.

Run independent analyses in parallel when possible. Base findings on the available diff and repository context. Do not guess at missing details.

Combine the results into one report matching the supplied schema: include the pull request, each file's three analyses, summary totals, prioritized recommendations, and metadata. Keep all required fields, use the expected enum values, and return valid structured JSON.`;
}

import * as dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';
import { CodeReviewOrchestrator } from './orchestrator.js';
import { ReportGenerator } from './utils/report-generator.js';
import { logger } from './utils/logger.js';

dotenv.config();

async function main() {
  const [owner, repo, prStr] = process.argv.slice(2);

  if (!owner || !repo || !prStr) {
    console.error('Missing required arguments.');
    console.error('Usage: npm run dev -- <owner> <repo> <pr-number>');
    console.error('Example: npm run dev -- octocat Hello-World 1');
    process.exit(1);
  }

  const prNumber = parseInt(prStr, 10);
  if (Number.isNaN(prNumber) || prNumber <= 0) {
    console.error('The pull request number must be a positive integer.');
    console.error(`Received: "${prStr}"`);
    process.exit(1);
  }

  const hasAnthropicAuth = !!process.env.ANTHROPIC_API_KEY;
  const hasAWSAuth = !!process.env.AWS_ACCESS_KEY_ID && !!process.env.AWS_SECRET_ACCESS_KEY;

  if (!hasAnthropicAuth && !hasAWSAuth) {
    console.error('No model credentials were found.');
    console.error('Set ANTHROPIC_API_KEY, or configure AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY.');
    process.exit(1);
  }

  if (hasAWSAuth) {
    if (!process.env.AWS_REGION) {
      console.error('AWS_REGION must be set when using Bedrock.');
      process.exit(1);
    }
    console.log('Using AWS Bedrock.');
  } else {
    console.log('Using the Anthropic API.');
  }

  if (!process.env.ANTHROPIC_MODEL) {
    console.error('Set ANTHROPIC_MODEL to the model ID you want to use.');
    process.exit(1);
  }

  try {
    console.log(`Reviewing ${owner}/${repo}#${prNumber}...`);

    const orchestrator = new CodeReviewOrchestrator({
      model: process.env.ANTHROPIC_MODEL
    });

    const report = await orchestrator.reviewPullRequest(owner, repo, prNumber);

    const reportGenerator = new ReportGenerator();

    const reportsDir = path.join(process.cwd(), 'reports');
    if (!fs.existsSync(reportsDir)) {
      fs.mkdirSync(reportsDir, { recursive: true });
    }

    const filenameBase = `${owner}_${repo}_${prNumber}`;

    const markdownReport = reportGenerator.generateMarkdownReport(report);
    const markdownPath = path.join(reportsDir, `${filenameBase}.md`);
    fs.writeFileSync(markdownPath, markdownReport);
    console.log(`Markdown report saved: ${markdownPath}`);

    const htmlReport = reportGenerator.generateHTMLReport(report);
    const htmlPath = path.join(reportsDir, `${filenameBase}.html`);
    fs.writeFileSync(htmlPath, htmlReport);
    console.log(`HTML report saved: ${htmlPath}`);

    const jsonReport = reportGenerator.generateJSONReport(report);
    const jsonPath = path.join(reportsDir, `${filenameBase}.json`);
    fs.writeFileSync(jsonPath, jsonReport);
    console.log(`JSON report saved: ${jsonPath}`);

    console.log(`\nReview complete. Overall score: ${report.summary.overallScore}/100`);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error(`Review failed: ${errorMessage}`);
    logger.error('CLI error', { error: errorMessage });
    process.exit(1);
  }
}

main();

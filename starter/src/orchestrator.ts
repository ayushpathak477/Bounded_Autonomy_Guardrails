import { query } from '@anthropic-ai/claude-agent-sdk';
import { ReviewReportSchema, ReviewReportJSONSchema } from './types/report-types.js';
import { mcpServersConfig } from './config/mcp.config.js';
import { buildOrchestratorPrompt } from './prompts/index.js';
import {
  codeQualityAnalyzer,
  testCoverageAnalyzer,
  refactoringSuggester
} from './agents/index.js';
import { logger } from './utils/logger.js';

export interface CodeReviewOrchestratorOptions {
  model?: string;
  maxTurns?: number;
}

export class CodeReviewOrchestrator {
  private model: string;
  private maxTurns: number;

  constructor(options: CodeReviewOrchestratorOptions = {}) {
    this.model = options.model || process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-5-20250929';
    this.maxTurns = options.maxTurns || 10;
  }

  async reviewPullRequest(
    owner: string,
    repo: string,
    prNumber: number
  ) {
    const startTime = Date.now();
    logger.info(`Starting PR review: ${owner}/${repo}#${prNumber}`);

    try {
      const serverConfigs = {
        github: mcpServersConfig.github,
        eslint: mcpServersConfig.eslint
      };

      const agents = {
        'code-quality-analyzer': codeQualityAnalyzer,
        'test-coverage-analyzer': testCoverageAnalyzer,
        'refactoring-suggester': refactoringSuggester
      };

      const orchestratorPrompt = buildOrchestratorPrompt(owner, repo, prNumber);

      const options = {
        model: this.model,
        agents,
        mcpServers: serverConfigs,
        allowedTools: [
          'Task',
          'Skill',
          'mcp__github__get_pull_request',
          'mcp__github__get_pull_request_files',
          'mcp__github__get_file_contents',
          'mcp__github__search_code'
        ],
        outputFormat: {
          type: 'json_schema' as const,
          schema: ReviewReportJSONSchema
        },
        maxTurns: this.maxTurns,
        permissionMode: 'default' as const,
        settingSources: ['project' as const]
      };

      logger.debug('Invoking orchestrator query');
      let finalResult: any;

      for await (const message of query({ prompt: orchestratorPrompt, options })) {
        if (message.type === 'assistant') {
          logger.debug('Orchestrator response received');
        } else if (message.type === 'result') {
          finalResult = message;
        }
      }

      if (!finalResult || finalResult.subtype !== 'success' || finalResult.is_error) {
        const errors = finalResult && 'errors' in finalResult ? finalResult.errors.join('; ') : '';
        throw new Error(`Orchestrator did not complete successfully${errors ? `: ${errors}` : ''}`);
      }

      let report: any;

      if (finalResult.structured_output) {
        const parsed = ReviewReportSchema.safeParse(finalResult.structured_output);
        if (!parsed.success) {
          logger.error('Invalid structured output', { errors: parsed.error.errors });
          throw new Error(`Invalid structured output: ${parsed.error.message}`);
        }
        report = parsed.data;
      } else {
        throw new Error('No structured output in final message');
      }

      report.metadata.analyzedAt = new Date().toISOString();
      report.metadata.duration = Date.now() - startTime;
      report.metadata.agentVersions = {
        orchestrator: 'v1.0',
        'code-quality-analyzer': 'v1.0',
        'test-coverage-analyzer': 'v1.0',
        'refactoring-suggester': 'v1.0'
      };

      logger.info('PR review completed', {
        owner,
        repo,
        prNumber,
        score: report.summary.overallScore,
        duration: report.metadata.duration
      });

      return report;
    } catch (error) {
      logger.error('PR review failed', {
        owner,
        repo,
        prNumber,
        error: error instanceof Error ? error.message : String(error)
      });
      throw error;
    }
  }
}

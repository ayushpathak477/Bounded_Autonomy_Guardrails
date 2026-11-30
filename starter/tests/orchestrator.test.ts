import { describe, it, expect, vi } from 'vitest';
import {
  CodeQualityResultSchema,
  TestCoverageResultSchema,
  RefactoringSuggestionSchema,
  ReviewReportSchema
} from '../src/types/index.js';
import { CodeReviewOrchestrator } from '../src/orchestrator.js';
import { RateLimiter, withRateLimit } from '../src/utils/rate-limiter.js';

describe('Schema Validation', () => {
  describe('CodeQualityResultSchema', () => {
    it('accepts a code quality result', () => {
      const validData = {
        file: 'src/index.ts',
        issues: [
          {
            line: 42,
            severity: 'high' as const,
            category: 'security' as const,
            description: 'SQL injection vulnerability',
            suggestion: 'Use parameterized queries'
          }
        ],
        overallScore: 75,
        summary: 'Found security issues'
      };

      const result = CodeQualityResultSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('rejects an unknown severity', () => {
      const invalidData = {
        file: 'src/index.ts',
        issues: [
          {
            line: 42,
            severity: 'invalid' as any,
            category: 'security' as const,
            description: 'Issue',
            suggestion: 'Fix it'
          }
        ],
        overallScore: 75,
        summary: 'Issues'
      };

      const result = CodeQualityResultSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('rejects scores above 100', () => {
      const invalidData = {
        file: 'src/index.ts',
        issues: [],
        overallScore: 150,
        summary: 'Issues'
      };

      const result = CodeQualityResultSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('requires all result fields', () => {
      const invalidData = {
        file: 'src/index.ts'
        // Missing: issues, overallScore, summary
      };

      const result = CodeQualityResultSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('allows an empty issue list', () => {
      const validData = {
        file: 'src/index.ts',
        issues: [],
        overallScore: 100,
        summary: 'No issues found'
      };

      const result = CodeQualityResultSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });
  });

  describe('TestCoverageResultSchema', () => {
    it('accepts a test coverage result', () => {
      const validData = {
        file: 'src/utils.ts',
        hasTests: true,
        testFiles: ['src/__tests__/utils.test.ts'],
        untestedPaths: [
          {
            type: 'function' as const,
            location: 'calculateTotal()',
            priority: 'high' as const,
            reasoning: 'Critical business logic',
            suggestedTest: 'it("should sum values correctly")'
          }
        ],
        coverageEstimate: 65,
        summary: 'Good coverage with gaps in edge cases'
      };

      const result = TestCoverageResultSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('allows an empty list of untested paths', () => {
      const validData = {
        file: 'src/utils.ts',
        hasTests: true,
        testFiles: ['src/__tests__/utils.test.ts'],
        untestedPaths: [],
        coverageEstimate: 100,
        summary: 'Full coverage'
      };

      const result = TestCoverageResultSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('rejects an unknown path type', () => {
      const invalidData = {
        file: 'src/utils.ts',
        hasTests: true,
        testFiles: [],
        untestedPaths: [
          {
            type: 'invalid' as any,
            location: 'func()',
            priority: 'high' as const,
            reasoning: 'Test this',
            suggestedTest: 'test code'
          }
        ],
        coverageEstimate: 50,
        summary: 'Issues'
      };

      const result = TestCoverageResultSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('rejects coverage above 100 percent', () => {
      const invalidData = {
        file: 'src/utils.ts',
        hasTests: false,
        testFiles: [],
        untestedPaths: [],
        coverageEstimate: 150,
        summary: 'Issues'
      };

      const result = TestCoverageResultSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });

  describe('RefactoringSuggestionSchema', () => {
    it('accepts a refactoring suggestion', () => {
      const validData = {
        file: 'src/controller.ts',
        suggestions: [
          {
            type: 'extract-function' as const,
            location: 'handleRequest() lines 45-80',
            impact: 'high' as const,
            description: 'Extract validation logic',
            before: 'if (x) { ... }',
            after: 'validateInput(x)',
            benefits: 'Improves readability and testability'
          }
        ],
        summary: 'Found refactoring opportunities'
      };

      const result = RefactoringSuggestionSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('accepts more than one suggestion', () => {
      const validData = {
        file: 'src/controller.ts',
        suggestions: [
          {
            type: 'extract-function' as const,
            location: 'func1',
            impact: 'high' as const,
            description: 'Extract',
            before: 'old',
            after: 'new',
            benefits: 'Better'
          },
          {
            type: 'rename' as const,
            location: 'func2',
            impact: 'low' as const,
            description: 'Rename',
            before: 'old',
            after: 'new',
            benefits: 'Clarity'
          }
        ],
        summary: 'Multiple opportunities'
      };

      const result = RefactoringSuggestionSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('allows an empty suggestion list', () => {
      const validData = {
        file: 'src/controller.ts',
        suggestions: [],
        summary: 'No refactoring needed'
      };

      const result = RefactoringSuggestionSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('rejects an unknown suggestion type', () => {
      const invalidData = {
        file: 'src/controller.ts',
        suggestions: [
          {
            type: 'invalid' as any,
            location: 'func',
            impact: 'high' as const,
            description: 'Issue',
            before: 'old',
            after: 'new',
            benefits: 'Better'
          }
        ],
        summary: 'Issues'
      };

      const result = RefactoringSuggestionSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });

  describe('ReviewReportSchema', () => {
    it('accepts a complete review report', () => {
      const validData = {
        pullRequest: {
          owner: 'octocat',
          repo: 'Hello-World',
          number: 1
        },
        fileReviews: [
          {
            file: 'src/index.ts',
            codeQuality: {
              file: 'src/index.ts',
              issues: [],
              overallScore: 85,
              summary: 'Good quality'
            },
            testCoverage: {
              file: 'src/index.ts',
              hasTests: true,
              testFiles: ['src/__tests__/index.test.ts'],
              untestedPaths: [],
              coverageEstimate: 90,
              summary: 'Well tested'
            },
            refactorings: {
              file: 'src/index.ts',
              suggestions: [],
              summary: 'No refactoring needed'
            }
          }
        ],
        summary: {
          totalFiles: 1,
          overallScore: 85,
          criticalIssues: 0,
          highPriorityTests: 0,
          refactoringOpportunities: 0
        },
        recommendations: [
          {
            priority: 'low' as const,
            category: 'Documentation',
            description: 'Add JSDoc comments',
            files: ['src/index.ts']
          }
        ],
        metadata: {
          analyzedAt: new Date().toISOString(),
          duration: 5000,
          agentVersions: { orchestrator: 'v1.0' }
        }
      };

      const result = ReviewReportSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('allows a report with no file reviews', () => {
      const validData = {
        pullRequest: { owner: 'owner', repo: 'repo', number: 1 },
        fileReviews: [],
        summary: {
          totalFiles: 0,
          overallScore: 100,
          criticalIssues: 0,
          highPriorityTests: 0,
          refactoringOpportunities: 0
        },
        recommendations: [],
        metadata: {
          analyzedAt: new Date().toISOString(),
          duration: 1000,
          agentVersions: {}
        }
      };

      const result = ReviewReportSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('requires a numeric pull request number', () => {
      const invalidData = {
        pullRequest: { owner: 'owner', repo: 'repo', number: '1' as any },
        fileReviews: [],
        summary: {
          totalFiles: 0,
          overallScore: 100,
          criticalIssues: 0,
          highPriorityTests: 0,
          refactoringOpportunities: 0
        },
        recommendations: [],
        metadata: {
          analyzedAt: new Date().toISOString(),
          duration: 1000,
          agentVersions: {}
        }
      };

      const result = ReviewReportSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });

  describe('Edge Cases', () => {
    it('accepts scores at both ends of the range', () => {
      const dataMin = {
        file: 'src/test.ts',
        issues: [],
        overallScore: 0,
        summary: 'Critical issues'
      };
      expect(CodeQualityResultSchema.safeParse(dataMin).success).toBe(true);

      const dataMax = {
        file: 'src/test.ts',
        issues: [],
        overallScore: 100,
        summary: 'Perfect'
      };
      expect(CodeQualityResultSchema.safeParse(dataMax).success).toBe(true);
    });

    it('accepts punctuation in text fields', () => {
      const validData = {
        file: 'src/special-chars@#$.ts',
        issues: [
          {
            line: 1,
            severity: 'high' as const,
            category: 'security' as const,
            description: 'Issue with <script> tags',
            suggestion: 'Use & quotes correctly'
          }
        ],
        overallScore: 50,
        summary: 'Issues with "quotes" and \'apostrophes\''
      };

      const result = CodeQualityResultSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('accepts long text fields', () => {
      const longString = 'x'.repeat(10000);
      const validData = {
        file: 'src/test.ts',
        issues: [
          {
            line: 1,
            severity: 'low' as const,
            category: 'style' as const,
            description: longString,
            suggestion: longString
          }
        ],
        overallScore: 80,
        summary: longString
      };

      const result = CodeQualityResultSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });
  });
});

describe('CodeReviewOrchestrator', () => {
  describe('Configuration', () => {
    it('uses the default options', () => {
      const orchestrator = new CodeReviewOrchestrator();
      expect(orchestrator).toBeDefined();
    });

    it('accepts a custom model', () => {
      const orchestrator = new CodeReviewOrchestrator({
        model: 'claude-haiku-4-5-20251001'
      });
      expect(orchestrator).toBeDefined();
    });

    it('accepts a custom turn limit', () => {
      const orchestrator = new CodeReviewOrchestrator({
        maxTurns: 20
      });
      expect(orchestrator).toBeDefined();
    });
  });

  describe('withRateLimit', () => {
    it('does not release a slot when acquiring one fails', async () => {
      const limiter = new RateLimiter();
      vi.spyOn(limiter, 'acquire').mockRejectedValue(new Error('acquire failed'));
      const release = vi.spyOn(limiter, 'release');

      await expect(withRateLimit(limiter, async () => undefined))
        .rejects.toThrow('acquire failed');
      expect(release).not.toHaveBeenCalled();
    });
  });
});

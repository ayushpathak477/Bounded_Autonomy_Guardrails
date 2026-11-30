# Pull Request Review Tool

A command-line app for reviewing GitHub pull requests with the Claude Agent
SDK. Three agents look at each changed file from different angles: code quality,
test coverage, and possible refactoring. The app combines their results into
reports.

## Requirements

- Node.js 18 or newer
- An Anthropic API key, or AWS Bedrock credentials
- GitHub access to the repository being reviewed

## Install

From this directory, install the packages:

```sh
npm install
```

Copy `.env.example` to `.env`, then set the values for your environment. At
minimum, provide `ANTHROPIC_MODEL` and one supported authentication method:

**Anthropic API**

```env
ANTHROPIC_API_KEY=your-key
ANTHROPIC_MODEL=claude-sonnet-4-5-20250929
```

**AWS Bedrock**

```env
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
AWS_REGION=us-west-2
ANTHROPIC_MODEL=your-bedrock-model-id
```

Set `GITHUB_TOKEN` if you need to access a private repository or want the higher
rate limits available to authenticated requests. Keep real credentials in
`.env`; do not commit that file.

## Run a review

Pass the repository owner, repository name, and pull request number:

```sh
npm run dev -- <owner> <repository> <pull-request-number>
```

Example:

```sh
npm run dev -- octocat Hello-World 1
```

The app writes Markdown, HTML, and JSON files to `reports/`. To run the
compiled version instead:

```sh
npm run build
npm start -- <owner> <repository> <pull-request-number>
```

## Development checks

```sh
npm run lint
npm test
npm run test:watch
```

## Configuration

The command reads `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL`, and, for Bedrock,
`AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, and `AWS_REGION`. `GITHUB_TOKEN`
is passed to the GitHub MCP server. `LOG_LEVEL` controls Winston logging.

The MCP server commands are defined in `src/config/mcp.config.ts`. Agent roles
live in `src/agents/`; their instructions are in `src/prompts/`. Zod schemas in
`src/types/` validate the combined report before it is saved.

## Report contents

Each report includes the pull request identifier, findings grouped by file,
overall counts and score, recommendations, and timing metadata. The JSON
structure is defined by `ReviewReportSchema` in `src/types/report-types.ts`.

## Skills

The `.claude/skills/` folder contains reusable review guidance. The example
JavaScript skill is available to agents that have the `invoke_skill` tool.
Additional skills can be added as folders containing a `SKILL.md` file.

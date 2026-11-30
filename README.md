# Pull Request Review Tool

This folder contains a TypeScript command-line app that reviews GitHub pull
requests. It asks three focused agents to inspect changed files, then combines
their findings into Markdown, HTML, and JSON reports.

## What it checks

- Code quality, including security and likely bugs
- Missing or weak test coverage
- Small, practical refactoring ideas

The app uses the Claude Agent SDK for analysis, GitHub MCP to read pull request
data, and ESLint MCP for linting support. Agent responses are checked against
Zod schemas before reports are written.

## Run it

The runnable app is in [`starter/`](./starter/). You will need Node.js 18 or
newer, an Anthropic API key (or AWS Bedrock credentials), and access to the
GitHub repository you want to review.

```sh
cd starter
npm install
```

Create a `.env` file using `.env.example` as a guide. Set `ANTHROPIC_MODEL`,
then provide either `ANTHROPIC_API_KEY` or the AWS credentials described in
`starter/README.md`. A GitHub token is optional for public repositories and
recommended when higher API limits or private-repository access are needed.

Start a review with:

```sh
npm run dev -- <owner> <repository> <pull-request-number>
```

For example:

```sh
npm run dev -- octocat Hello-World 1
```

Reports are saved under `starter/reports/`.

## Checks

Run these from `starter/`:

```sh
npm run lint
npm test
npm run build
```

See [`starter/README.md`](./starter/README.md) for configuration details,
commands, and report fields.

# GitHub API

## Setup

Install the Octokit client:

```bash
npm install octokit
```

## Environment Variables

- `GITHUB_TOKEN` (required) — Personal access token or GitHub App token. Needs `repo` scope for private repositories, `public_repo` for public-only access.

## Capabilities

You can interact with GitHub through the Octokit REST API:

- **List repositories** for a user or organization
- **Create issues** on any accessible repository
- **Read repository metadata** including stars, forks, and language breakdown
- **Manage pull requests** — list, create, and comment

## Usage

```javascript
const { Octokit } = require("octokit");
const octokit = new Octokit({ auth: process.env.GITHUB_TOKEN });

// List repos for an org
const { data: repos } = await octokit.rest.repos.listForOrg({
  org: "V1Michigan",
  type: "all",
});

// Create an issue
await octokit.rest.issues.create({
  owner: "V1Michigan",
  repo: "anton-with-skills",
  title: "Bug: something broke",
  body: "Steps to reproduce...",
  labels: ["bug"],
});

// Get repo info
const { data: repo } = await octokit.rest.repos.get({
  owner: "V1Michigan",
  repo: "anton-with-skills",
});
console.log(`${repo.full_name} — ${repo.stargazers_count} stars`);
```

## Notes

- Rate limit: 5,000 requests/hour for authenticated requests.
- Use `owner/repo` format consistently.
- For pagination, Octokit supports `octokit.paginate()` to fetch all pages automatically.

let client;
function getClient() {
  if (!client) {
    const { Octokit } = require("octokit");
    client = new Octokit({ auth: process.env.GITHUB_TOKEN });
  }
  return client;
}

module.exports = {
  name: "create_github_issue",
  description:
    "Create a new issue on a GitHub repository. Requires owner and repo name.",
  schema: {
    type: "object",
    properties: {
      owner: {
        type: "string",
        description: "Repository owner (user or organization)",
      },
      repo: {
        type: "string",
        description: "Repository name",
      },
      title: {
        type: "string",
        description: "Issue title",
      },
      body: {
        type: "string",
        description: "Issue body in Markdown (optional)",
      },
      labels: {
        type: "array",
        items: { type: "string" },
        description: "Labels to apply (optional)",
      },
    },
    required: ["owner", "repo", "title"],
  },
  handler: async ({ owner, repo, title, body, labels }) => {
    const octokit = getClient();
    const { data } = await octokit.rest.issues.create({
      owner,
      repo,
      title,
      ...(body && { body }),
      ...(labels && { labels }),
    });
    return {
      number: data.number,
      url: data.html_url,
      state: data.state,
    };
  },
};

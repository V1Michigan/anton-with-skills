let client;
function getClient() {
  if (!client) {
    const { Octokit } = require("octokit");
    client = new Octokit({ auth: process.env.GITHUB_TOKEN });
  }
  return client;
}

module.exports = {
  name: "list_github_repos",
  description:
    "List repositories for a GitHub user or organization. Returns name, URL, description, and star count.",
  schema: {
    type: "object",
    properties: {
      owner: {
        type: "string",
        description: "GitHub username or organization name",
      },
      type: {
        type: "string",
        enum: ["all", "public", "private", "forks", "sources", "member"],
        description: "Filter by repo type (default: all)",
        default: "all",
      },
      sort: {
        type: "string",
        enum: ["created", "updated", "pushed", "full_name"],
        description: "Sort field (default: created)",
        default: "created",
      },
      per_page: {
        type: "number",
        description: "Results per page (default 30, max 100)",
        default: 30,
      },
    },
    required: ["owner"],
  },
  handler: async ({ owner, type = "all", sort = "created", per_page = 30 }) => {
    const octokit = getClient();

    let data;
    try {
      const response = await octokit.rest.repos.listForOrg({
        org: owner,
        type,
        sort,
        per_page,
      });
      data = response.data;
    } catch {
      const response = await octokit.rest.repos.listForUser({
        username: owner,
        type,
        sort,
        per_page,
      });
      data = response.data;
    }

    return {
      repos: data.map((r) => ({
        name: r.name,
        full_name: r.full_name,
        description: r.description,
        url: r.html_url,
        stars: r.stargazers_count,
        language: r.language,
        private: r.private,
      })),
    };
  },
};

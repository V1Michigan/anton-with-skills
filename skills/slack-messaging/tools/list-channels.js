let client;
function getClient() {
  if (!client) {
    const { WebClient } = require("@slack/web-api");
    client = new WebClient(process.env.SLACK_BOT_TOKEN);
  }
  return client;
}

module.exports = {
  name: "list_slack_channels",
  description:
    "List Slack channels the bot has access to. Returns channel names and IDs.",
  schema: {
    type: "object",
    properties: {
      types: {
        type: "string",
        description:
          "Comma-separated channel types: public_channel, private_channel, mpim, im",
        default: "public_channel",
      },
      limit: {
        type: "number",
        description: "Max channels to return (default 100, max 1000)",
        default: 100,
      },
    },
  },
  handler: async ({ types = "public_channel", limit = 100 }) => {
    const slack = getClient();
    const result = await slack.conversations.list({ types, limit });
    return {
      channels: result.channels.map((ch) => ({
        id: ch.id,
        name: ch.name,
        topic: ch.topic?.value || "",
        num_members: ch.num_members,
      })),
    };
  },
};

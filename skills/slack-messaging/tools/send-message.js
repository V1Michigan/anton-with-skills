let client;
function getClient() {
  if (!client) {
    const { WebClient } = require("@slack/web-api");
    client = new WebClient(process.env.SLACK_BOT_TOKEN);
  }
  return client;
}

module.exports = {
  name: "send_slack_message",
  description:
    "Send a message to a Slack channel or thread. Use channel IDs (C01ABCDEF) for reliability.",
  schema: {
    type: "object",
    properties: {
      channel: {
        type: "string",
        description: "Channel ID or name to post to",
      },
      text: {
        type: "string",
        description: "Message text (supports Slack mrkdwn formatting)",
      },
      thread_ts: {
        type: "string",
        description: "Parent message timestamp to reply in a thread (optional)",
      },
    },
    required: ["channel", "text"],
  },
  handler: async ({ channel, text, thread_ts }) => {
    const slack = getClient();
    const result = await slack.chat.postMessage({
      channel,
      text,
      ...(thread_ts && { thread_ts }),
    });
    return {
      ok: result.ok,
      channel: result.channel,
      ts: result.ts,
    };
  },
};

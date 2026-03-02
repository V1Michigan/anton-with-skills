# Slack Messaging

## Setup

Install the Slack Web API client:

```bash
npm install @slack/web-api
```

## Environment Variables

- `SLACK_BOT_TOKEN` (required) — Bot User OAuth Token starting with `xoxb-`. Grants access to channels the bot has been invited to.

## Capabilities

You can interact with Slack workspaces through the Slack Web API:

- **Send messages** to channels and threads
- **List channels** the bot has access to
- **Reply to threads** using a parent message timestamp

## Usage

```javascript
const { WebClient } = require("@slack/web-api");
const slack = new WebClient(process.env.SLACK_BOT_TOKEN);

// Send a message
await slack.chat.postMessage({
  channel: "#general",
  text: "Hello from Anton!",
});

// Reply in a thread
await slack.chat.postMessage({
  channel: "#general",
  text: "Thread reply",
  thread_ts: "1234567890.123456",
});

// List channels
const result = await slack.conversations.list({ types: "public_channel" });
for (const channel of result.channels) {
  console.log(`${channel.name} (${channel.id})`);
}
```

## Notes

- The bot must be invited to a channel before it can post there.
- Use channel IDs (e.g. `C01ABCDEF`) instead of names for reliability.
- Rate limits apply — the SDK handles retries automatically.

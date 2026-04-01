# Gmail → Slack Notifier

Automatically sends a Slack notification whenever a new email matching a specific subject arrives in Gmail. Built with Google Apps Script + Gmail Labels + Slack Incoming Webhook. No third-party services required (no Zapier, Make, etc.).

## How it works

```
Gmail (new email)
    └─► Gmail Filter → label "slack-notify"
            └─► Google Apps Script (runs every N minutes)
                    └─► Slack Incoming Webhook → message in channel
```

1. A Gmail filter catches emails by subject and applies the `slack-notify` label
2. The script runs on a schedule, finds emails with that label
3. Sends a notification to Slack with a direct link to the email
4. Moves the label to `slack-notified` to prevent duplicates

---

## Setup

### Step 1 — Gmail: create a label and filter

1. Open Gmail → **Settings → See all settings → Filters and Blocked Addresses**
2. Click **Create a new filter**
3. In the **Subject** field, enter a keyword (e.g. `Invoice`, `Alert`, `Urgent`)
4. Click **Create filter** → check **Apply the label**
5. Create a new label: `slack-notify`
6. Save the filter

> You can create multiple filters with different subject keywords — all of them can share the same `slack-notify` label.

---

### Step 2 — Slack: create an Incoming Webhook

1. Go to [api.slack.com/apps](https://api.slack.com/apps) → **Create New App → From scratch**
2. Name your app (e.g. `Gmail Notifier`) and select your Workspace
3. In the left menu: **Incoming Webhooks → Activate Incoming Webhooks → ON**
4. Click **Add New Webhook to Workspace**
5. Select a channel (e.g. `#notifications`) → **Allow**
6. Copy the Webhook URL:
   ```
   https://hooks.slack.com/services/XXX/YYY/ZZZ
   ```

> Leave **Distribution Status** as **Not distributed** — the app only works within your workspace, which is exactly what you need.

---

### Step 3 — Google Apps Script: add the code

1. Go to [script.google.com](https://script.google.com) → **New project**
2. Name the project (e.g. `GmailSlackNotifier`)
3. Paste the code from [`Code.gs`](./Code.gs)
4. Replace the constants at the top of the script:

```javascript
const SLACK_WEBHOOK_URL = 'https://hooks.slack.com/services/XXX/YYY/ZZZ';
const GMAIL_LABEL       = 'slack-notify';    // label for incoming emails
const PROCESSED_LABEL   = 'slack-notified';  // label applied after processing
```

---

### Step 4 — Test manually

1. Select `checkAndNotify` in the function dropdown
2. Click **▶ Run**
3. On first run, a permissions dialog will appear:
   **Review permissions → Advanced → Go to (project name) → Allow**
4. Check Slack — a notification should appear

---

### Step 5 — Set up automatic trigger

1. In the editor: click the **Triggers** icon (clock) → **Add Trigger**
2. Configure as follows:

| Setting | Value |
|---|---|
| Function to run | `checkAndNotify` |
| Event source | Time-driven |
| Type of time | Minutes timer |
| Interval | Every 15 minutes |

3. Click **Save**

---

## Repository structure

```
gmail-slack-notifier/
├── README.md   ← this file
└── Code.gs     ← Google Apps Script code
```

---

## Troubleshooting

**Script ran but nothing happened**
- Check the logs: **View → Logs** in the Apps Script editor
- Make sure the `slack-notify` label exists in Gmail and there are emails tagged with it

**Slack is not receiving messages**
- Double-check the Webhook URL in the `SLACK_WEBHOOK_URL` constant
- Make sure Incoming Webhooks is enabled in your Slack App settings

**Duplicate notifications**
- Verify that the `slack-notified` label exists and the script is applying it successfully after processing

---

## Requirements

- Gmail account (Google Workspace or personal)
- Slack workspace with permission to create apps
- Google Apps Script (free, included with any Google account)

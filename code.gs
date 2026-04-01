const SLACK_WEBHOOK_URL = 'https://hooks.slack.com/services/XXX/YYY/ZZZ'; // replace with your webhook
const GMAIL_LABEL = 'slack-notify'; // label name
const PROCESSED_LABEL = 'slack-notified'; // processed letters label name
const LOCALE_STR = 'uk-UA'; // replace with your country code

function checkAndNotify() {
  // Search for a label for incoming emails
  let label = GmailApp.getUserLabelByName(GMAIL_LABEL);
  if (!label) {
    Logger.log('Label not found: ' + GMAIL_LABEL);
    return;
  }

  // Search for or create a label for processed emails
  let processedLabel = GmailApp.getUserLabelByName(PROCESSED_LABEL);
  if (!processedLabel) {
    processedLabel = GmailApp.createLabel(PROCESSED_LABEL);
  }

  // Processing labeled threads (max. 20 at a time)
  const threads = label.getThreads(0, 20);

  for (const thread of threads) {
    const messages = thread.getMessages();
    const lastMsg = messages[messages.length - 1];

    const subject = lastMsg.getSubject();
    const sender  = lastMsg.getFrom();
    const date    = lastMsg.getDate().toLocaleString(LOCALE_STR);
    const msgId   = lastMsg.getId();
    const gmailUrl = 'https://mail.google.com/mail/u/0/#inbox/' + msgId;

    const payload = {
      blocks: [
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: `📧 *New letter*\n*From:* ${sender}\n*Subject:* ${subject}\n*Time:* ${date}\n<${gmailUrl}|📬 Open in Gmail>`
          }
        }
      ]
    };

    // Sending to Slack
    const options = {
      method: 'post',
      contentType: 'application/json',
      payload: JSON.stringify(payload),
      muteHttpExceptions: true
    };

    const response = UrlFetchApp.fetch(SLACK_WEBHOOK_URL, options);
    if (response.getResponseCode() !== 200) {
      Logger.log('Slack error: ' + response.getContentText());
    }

    // Moving a thread: removing the old label, adding a new one
    thread.removeLabel(label);
    thread.addLabel(processedLabel);
  }

  Logger.log(`Threads processed: ${threads.length}`);
}

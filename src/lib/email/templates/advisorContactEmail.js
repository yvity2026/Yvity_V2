function escapeHtml(value) {
  return String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function buildAdvisorContactEmail({
  advisorName,
  senderName,
  message,
  profileUrl,
}) {
  const safeAdvisorName = escapeHtml(advisorName || "Advisor");
  const safeSenderName = escapeHtml(senderName);
  const safeMessage = escapeHtml(message).replace(/\r?\n/g, "<br />");
  const safeProfileUrl = escapeHtml(profileUrl || "");

  const subject = `New message for ${advisorName || "your profile"} from ${senderName}`;

  const text = [
    `Hello ${advisorName || "Advisor"},`,
    "",
    "You received a new message from your YVITY public profile.",
    "",
    `Sender: ${senderName}`,
    "",
    "Message:",
    message,
    profileUrl ? `Profile: ${profileUrl}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const html = `
    <div style="margin:0;padding:32px;background:#f4f7f6;font-family:Arial,sans-serif;color:#143434;">
      <div style="max-width:620px;margin:0 auto;background:#ffffff;border-radius:20px;overflow:hidden;border:1px solid #e4ebe9;">
        <div style="background:#0f4f4f;padding:28px 32px;color:#ffffff;">
          <div style="font-size:13px;letter-spacing:1.2px;text-transform:uppercase;opacity:.8;">YVITY</div>
          <h1 style="margin:12px 0 0;font-size:28px;line-height:1.2;">New message from your public profile</h1>
        </div>
        <div style="padding:32px;">
          <p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#3d5555;">
            Hello ${safeAdvisorName}, you have received a new message from a visitor on your YVITY profile.
          </p>
          <div style="margin:24px 0;padding:20px;border-radius:16px;background:#f8fbfa;border:1px solid #dce9e6;">
            <div style="font-size:12px;color:#6b7d7c;letter-spacing:1px;text-transform:uppercase;margin-bottom:8px;">Sender name</div>
            <div style="font-size:18px;font-weight:700;color:#0f4f4f;">${safeSenderName}</div>
          </div>
          <div style="margin:24px 0;padding:20px;border-radius:16px;background:#ffffff;border:1px solid #dce9e6;">
            <div style="font-size:12px;color:#6b7d7c;letter-spacing:1px;text-transform:uppercase;margin-bottom:12px;">Message</div>
            <div style="font-size:15px;line-height:1.7;color:#3d5555;">${safeMessage}</div>
          </div>
          ${
            profileUrl
              ? `<div style="margin-top:20px;padding:16px 18px;border-left:4px solid #0f4f4f;background:#f4fbfb;border-radius:12px;">
            <p style="margin:0 0 8px;font-size:14px;line-height:1.6;color:#3d5555;">Profile link</p>
            <a href="${safeProfileUrl}" style="font-size:14px;color:#0f4f4f;text-decoration:none;word-break:break-all;">${safeProfileUrl}</a>
          </div>`
              : ""
          }
        </div>
      </div>
    </div>
  `.trim();

  return {
    subject,
    text,
    html,
  };
}

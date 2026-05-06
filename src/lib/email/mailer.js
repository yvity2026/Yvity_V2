import nodemailer from "nodemailer";

function getSmtpConfig() {
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;
  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT || 465);
  const secure =
    typeof process.env.SMTP_SECURE === "string"
      ? process.env.SMTP_SECURE === "true"
      : port === 465;

  if (!user || !pass) {
    throw new Error("EMAIL_USER and EMAIL_PASS are required");
  }

  return {
    user,
    host,
    port,
    secure,
    auth: {
      user,
      pass,
    },
  };
}

export async function sendMail({ to, subject, text, html, replyTo }) {
  const config = getSmtpConfig();
  const transporter = nodemailer.createTransport(config);

  await transporter.sendMail({
    from: `Team YVITY <${config.user}>`,
    to,
    subject,
    text,
    html,
    replyTo,
  });
}

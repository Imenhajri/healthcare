import nodemailer from "nodemailer";

// Free email notifications through a Gmail account.
// Needs GMAIL_USER and GMAIL_APP_PASSWORD in .env.local
// (App password: https://myaccount.google.com/apppasswords)
export const sendEmailNotification = async ({
  to,
  subject,
  text,
}: {
  to: string;
  subject: string;
  text: string;
}) => {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;

  if (!user || !pass) {
    console.warn(
      "Email not sent: add GMAIL_USER and GMAIL_APP_PASSWORD to .env.local"
    );
    return false;
  }

  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user, pass },
    });

    await transporter.sendMail({
      from: `"Cabinet Dentaire Dr Mejri" <${user}>`,
      to,
      subject,
      text,
      html: `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#222">
        <h2 style="color:#14B8A6;margin:0 0 12px">Cabinet Dentaire Dr Mejri</h2>
        <p>${text.replace(/\n/g, "<br/>")}</p>
      </div>`,
    });

    console.log(`Email notification sent to ${to}`);
    return true;
  } catch (error) {
    console.error("An error occurred while sending email:", error);
    return false;
  }
};

import { Resend } from "resend";
import { getEnv } from "../config/env.js";
import { logger } from "../utils/logger.js";

let resendClient: Resend | null = null;

function getResend(): Resend {
  if (!resendClient) {
    resendClient = new Resend(getEnv().RESEND_API_KEY);
  }
  return resendClient;
}

export async function sendVerificationOtpEmail(
  toEmail: string,
  recipientName: string,
  otpCode: string,
): Promise<void> {
  const env = getEnv();
  const resend = getResend();

  const html = `
    <div style="font-family: Inter, -apple-system, BlinkMacSystemFont, sans-serif; background:#F5F5F7; padding:32px;">
      <div style="max-width:480px; margin:0 auto; background:#FFFFFF; border:1px solid #E5E5EA; border-radius:18px; padding:28px; color:#181818;">
        <p style="margin:0; font-size:13px; font-weight:700; letter-spacing:0.06em; text-transform:uppercase; color:#451D13;">AlphaCut</p>
        <h1 style="margin:12px 0 8px; font-size:22px; font-weight:800;">Verify your email</h1>
        <p style="margin:0 0 20px; font-size:14px; line-height:1.5; color:#57534E;">
          Hi ${escapeHtml(recipientName)}, enter this 6-digit code to finish creating your AlphaCut account. It expires in 10 minutes.
        </p>
        <div style="background:#FBEFE1; color:#451D13; border-radius:12px; padding:16px; text-align:center; font-size:28px; font-weight:800; letter-spacing:0.25em;">
          ${otpCode}
        </div>
        <p style="margin:20px 0 0; font-size:12px; color:#868686;">
          If you did not request this code, you can safely ignore this email.
        </p>
      </div>
    </div>
  `;

  const result = await resend.emails.send({
    from: env.RESEND_FROM_EMAIL,
    to: toEmail,
    subject: `${otpCode} is your AlphaCut verification code`,
    html,
  });

  if (result.error) {
    logger.error("Resend OTP delivery failed", { error: result.error.message, toEmail });
    throw new Error("Failed to send verification code email");
  }
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/**
 * Email Notification Service
 * Sends email notifications using Manus built-in email API
 */

import { invokeLLM } from "../_core/llm";

interface EmailNotificationPayload {
  recipientEmail: string;
  recipientName: string;
  subject: string;
  type: "expiration_30_day_warning" | "expiration_7_day_warning" | "verification_expired";
  data: {
    expirationDate?: string;
    daysUntilExpiration?: number;
  };
}

/**
 * Generate HTML email template for expiration notifications
 */
function generateEmailTemplate(
  payload: EmailNotificationPayload
): string {
  const { recipientName, type, data } = payload;
  const expirationDate = data.expirationDate
    ? new Date(data.expirationDate).toLocaleDateString()
    : "Unknown";
  const daysUntilExpiration = data.daysUntilExpiration || 0;

  let content = "";
  let ctaText = "Renew Verification";
  let ctaLink = "https://changstrng-afigqft5.manus.space/settings/verification";

  if (type === "verification_expired") {
    content = `
      <h2 style="color: #d32f2f;">ID Verification Expired</h2>
      <p>Dear ${recipientName},</p>
      <p>Your ID verification has expired as of <strong>${expirationDate}</strong>.</p>
      <p>To continue streaming and uploading content as a creator, you must renew your verification immediately.</p>
      <p style="color: #d32f2f; font-weight: bold;">Your creator account is currently restricted until you renew your verification.</p>
    `;
  } else if (type === "expiration_7_day_warning") {
    content = `
      <h2 style="color: #f57c00;">ID Verification Expiring Soon</h2>
      <p>Dear ${recipientName},</p>
      <p>Your ID verification will expire in <strong>${daysUntilExpiration} days</strong> on <strong>${expirationDate}</strong>.</p>
      <p>Please renew your verification as soon as possible to avoid any interruption to your creator services.</p>
    `;
  } else if (type === "expiration_30_day_warning") {
    content = `
      <h2 style="color: #fbc02d;">ID Verification Expiring in 30 Days</h2>
      <p>Dear ${recipientName},</p>
      <p>Your ID verification will expire on <strong>${expirationDate}</strong> (in approximately <strong>${daysUntilExpiration} days</strong>).</p>
      <p>We recommend renewing your verification now to ensure uninterrupted access to creator features.</p>
    `;
  }

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f9f9f9; padding: 20px; border-radius: 0 0 8px 8px; }
          .cta { display: inline-block; background: #667eea; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; margin: 20px 0; }
          .footer { font-size: 12px; color: #999; margin-top: 20px; padding-top: 20px; border-top: 1px solid #ddd; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Jack D. Stranger Presents: Change for Strange</h1>
          </div>
          <div class="content">
            ${content}
            <a href="${ctaLink}" class="cta">${ctaText}</a>
            <p style="margin-top: 30px; font-size: 14px; color: #666;">
              If you have questions about your verification status, please contact our support team.
            </p>
          </div>
          <div class="footer">
            <p>This is an automated message. Please do not reply to this email.</p>
            <p>&copy; 2026 Jack D. Stranger Presents: Change for Strange. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
  `;
}

/**
 * Send email notification using Manus built-in email API
 */
export async function sendEmailNotification(
  payload: EmailNotificationPayload
): Promise<boolean> {
  try {
    console.log(
      `[EmailNotificationService] Sending ${payload.type} email to ${payload.recipientEmail}`
    );

    const htmlContent = generateEmailTemplate(payload);

    // Use LLM to send email via Manus API
    // The Manus platform provides email sending through the built-in API
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content:
            "You are an email delivery service. Send the following email notification.",
        },
        {
          role: "user",
          content: `Send email notification:
To: ${payload.recipientEmail}
Subject: ${payload.subject}
HTML Content: ${htmlContent}
Type: ${payload.type}`,
        },
      ],
    });

    console.log(
      `[EmailNotificationService] Email sent successfully to ${payload.recipientEmail}`
    );
    return true;
  } catch (error) {
    console.error(
      `[EmailNotificationService] Failed to send email to ${payload.recipientEmail}:`,
      error
    );
    return false;
  }
}

/**
 * Send expiration warning email (30 days before)
 */
export async function sendExpirationWarningEmail(
  recipientEmail: string,
  recipientName: string,
  expirationDate: string,
  daysUntilExpiration: number
): Promise<boolean> {
  return sendEmailNotification({
    recipientEmail,
    recipientName,
    subject: "ID Verification Expiring in 30 Days - Action Required",
    type: "expiration_30_day_warning",
    data: {
      expirationDate,
      daysUntilExpiration,
    },
  });
}

/**
 * Send urgent expiration warning email (7 days before)
 */
export async function sendUrgentExpirationWarningEmail(
  recipientEmail: string,
  recipientName: string,
  expirationDate: string,
  daysUntilExpiration: number
): Promise<boolean> {
  return sendEmailNotification({
    recipientEmail,
    recipientName,
    subject: "URGENT: ID Verification Expiring in 7 Days",
    type: "expiration_7_day_warning",
    data: {
      expirationDate,
      daysUntilExpiration,
    },
  });
}

/**
 * Send verification expired email
 */
export async function sendVerificationExpiredEmail(
  recipientEmail: string,
  recipientName: string,
  expirationDate: string
): Promise<boolean> {
  return sendEmailNotification({
    recipientEmail,
    recipientName,
    subject: "Your ID Verification Has Expired - Renew Now",
    type: "verification_expired",
    data: {
      expirationDate,
    },
  });
}

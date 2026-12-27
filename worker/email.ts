import type { WorkerEnv } from './db';

interface AuthEmail {
  to: string;
  subject: string;
  heading: string;
  body: string;
  linkLabel: string;
  url: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Sends a LaunchGecko-branded account email through Resend.
 *
 * When RESEND_API_KEY is not configured the email is not sent. In local
 * development (AUTH_DEBUG_LINKS=true) the link is written to the Worker log
 * so the flow can be tested without an email provider. Never enable
 * AUTH_DEBUG_LINKS on a deployed site.
 */
export async function sendAuthEmail(env: WorkerEnv, message: AuthEmail): Promise<void> {
  const apiKey = env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    if (env.AUTH_DEBUG_LINKS === 'true') {
      console.log(`[LaunchGecko auth email] to=${message.to} link=${message.url}`);
    } else {
      console.warn('LaunchGecko auth email was not sent: RESEND_API_KEY is not configured.');
    }
    return;
  }

  const from = env.EMAIL_FROM?.trim() || 'LaunchGecko <onboarding@resend.dev>';
  const safeHeading = escapeHtml(message.heading);
  const safeBody = escapeHtml(message.body);
  const safeUrl = escapeHtml(message.url);
  const safeLabel = escapeHtml(message.linkLabel);
  const html = `<!doctype html>
<html>
  <body style="margin:0;padding:24px;background:#f7f6f0;font-family:Arial,Helvetica,sans-serif;color:#171717;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;margin:0 auto;background:#ffffff;border:2px solid #171717;border-radius:18px;">
      <tr>
        <td style="padding:28px;">
          <p style="margin:0 0 20px;font-size:20px;font-weight:800;letter-spacing:-0.02em;">LaunchGecko</p>
          <h1 style="margin:0 0 12px;font-size:24px;line-height:1.2;">${safeHeading}</h1>
          <p style="margin:0 0 22px;font-size:15px;line-height:1.6;color:#3d3a33;">${safeBody}</p>
          <p style="margin:0 0 22px;">
            <a href="${safeUrl}" style="display:inline-block;padding:12px 20px;border:2px solid #171717;border-radius:10px;background:#2455e8;color:#ffffff;font-weight:700;text-decoration:none;">${safeLabel}</a>
          </p>
          <p style="margin:0;font-size:12px;line-height:1.6;color:#5f5b51;">If the button does not work, copy this link into your browser:<br /><a href="${safeUrl}" style="color:#2455e8;word-break:break-all;">${safeUrl}</a></p>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const text = `${message.heading}\n\n${message.body}\n\n${message.linkLabel}: ${message.url}\n\nLaunchGecko`;

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${apiKey}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [message.to],
        subject: message.subject,
        text,
        html,
      }),
    });
    if (!response.ok) {
      // Never log the recipient address or the link.
      console.error('LaunchGecko auth email failed with status', response.status);
    }
  } catch (error) {
    console.error('LaunchGecko auth email failed', error instanceof Error ? error.message : String(error));
  }
}

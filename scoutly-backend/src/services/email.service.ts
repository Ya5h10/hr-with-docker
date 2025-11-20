import axios from 'axios';

/**
 * Email Service using SendGrid or Resend
 */
export class EmailService {
  private provider: 'sendgrid' | 'resend' | null = null;
  private apiKey: string = '';
  private fromEmail: string = '';

  constructor() {
    if (process.env.SENDGRID_API_KEY) {
      this.provider = 'sendgrid';
      this.apiKey = process.env.SENDGRID_API_KEY;
      this.fromEmail = process.env.SENDGRID_FROM_EMAIL || 'noreply@yourcompany.com';
    } else if (process.env.RESEND_API_KEY) {
      this.provider = 'resend';
      this.apiKey = process.env.RESEND_API_KEY;
      this.fromEmail = process.env.SENDGRID_FROM_EMAIL || 'noreply@yourcompany.com';
    } else {
      console.warn('No email service configured. Please add SENDGRID_API_KEY or RESEND_API_KEY.');
    }
  }

  /**
   * Send email using configured provider
   */
  async sendEmail(options: {
    to: string;
    subject: string;
    html: string;
    text?: string;
  }) {
    if (!this.provider) {
      throw new Error('Email service not configured');
    }

    if (this.provider === 'sendgrid') {
      return this.sendViaSendGrid(options);
    } else {
      return this.sendViaResend(options);
    }
  }

  /**
   * Send email via SendGrid
   */
  private async sendViaSendGrid(options: {
    to: string;
    subject: string;
    html: string;
    text?: string;
  }) {
    try {
      const response = await axios.post(
        'https://api.sendgrid.com/v3/mail/send',
        {
          personalizations: [
            {
              to: [{ email: options.to }],
              subject: options.subject,
            },
          ],
          from: { email: this.fromEmail },
          content: [
            {
              type: 'text/html',
              value: options.html,
            },
          ],
        },
        {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
        }
      );

      return {
        success: true,
        messageId: response.headers['x-message-id'],
      };
    } catch (error: any) {
      console.error('SendGrid error:', error.response?.data || error.message);
      throw new Error('Failed to send email via SendGrid');
    }
  }

  /**
   * Send email via Resend
   */
  private async sendViaResend(options: {
    to: string;
    subject: string;
    html: string;
    text?: string;
  }) {
    try {
      const response = await axios.post(
        'https://api.resend.com/emails',
        {
          from: this.fromEmail,
          to: options.to,
          subject: options.subject,
          html: options.html,
          text: options.text,
        },
        {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
        }
      );

      return {
        success: true,
        messageId: response.data.id,
      };
    } catch (error: any) {
      console.error('Resend error:', error.response?.data || error.message);
      throw new Error('Failed to send email via Resend');
    }
  }

  /**
   * Send bulk emails
   */
  async sendBulkEmails(emails: Array<{
    to: string;
    subject: string;
    html: string;
  }>) {
    const results = {
      successful: [] as any[],
      failed: [] as any[],
    };

    for (const email of emails) {
      try {
        const result = await this.sendEmail(email);
        results.successful.push({ ...email, ...result });
      } catch (error) {
        results.failed.push({ ...email, error: 'Failed to send' });
      }
    }

    return results;
  }

  /**
   * Send campaign email with template
   */
  async sendCampaignEmail(options: {
    to: string;
    candidateName: string;
    jobTitle: string;
    companyName: string;
    customMessage?: string;
  }) {
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #4F46E5; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9f9f9; }
          .cta { background: #4F46E5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>${options.companyName}</h1>
          </div>
          <div class="content">
            <p>Hi ${options.candidateName},</p>
            
            <p>We came across your profile and were impressed by your experience and skills. We have an exciting opportunity for a <strong>${options.jobTitle}</strong> position that we believe would be a great fit for you.</p>
            
            ${options.customMessage ? `<p>${options.customMessage}</p>` : ''}
            
            <p>Would you be interested in learning more about this opportunity?</p>
            
            <a href="#" class="cta">View Job Details</a>
            
            <p>Best regards,<br>
            The ${options.companyName} Team</p>
          </div>
          <div class="footer">
            <p>If you're not interested, you can <a href="#">unsubscribe</a> from future emails.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail({
      to: options.to,
      subject: `Exciting ${options.jobTitle} Opportunity at ${options.companyName}`,
      html,
    });
  }
}

export const emailService = new EmailService();
export default emailService;


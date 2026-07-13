import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporter: nodemailer.Transporter;

  constructor(private readonly configService: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get<string>(
        'SMTP_HOST',
        'sandbox.smtp.mailtrap.io',
      ),
      port: this.configService.get<number>('SMTP_PORT', 2525),
      secure: this.configService.get<string>('SMTP_SECURE') === 'true', // true for 465, false for other ports
      auth: {
        user: this.configService.get<string>('SMTP_USER', ''),
        pass: this.configService.get<string>('SMTP_PASS', ''),
      },
    });
  }

  async sendVerificationEmail(email: string, token: string): Promise<void> {
    const frontendUrl = this.configService.get<string>(
      'FRONTEND_URL',
      'http://localhost:3000',
    );
    const verificationLink = `${frontendUrl}/verify-email?token=${token}`;

    try {
      await this.transporter.sendMail({
        from: this.configService.get<string>(
          'SMTP_FROM',
          '"EventHub" <noreply@eventhub.local>',
        ),
        to: email,
        subject: 'Verifikasi Email EventHub',
        html: `
          <h1>Selamat datang di EventHub!</h1>
          <p>Silakan klik tautan di bawah ini untuk memverifikasi email Anda:</p>
          <a href="${verificationLink}">${verificationLink}</a>
          <p>Tautan ini akan segera kedaluwarsa.</p>
        `,
      });
      this.logger.log(`Verification email sent to ${email}`);
    } catch (error) {
      this.logger.error(
        `Failed to send verification email to ${email}`,
        error.stack,
      );
      // We don't throw here to avoid failing the main transaction if email fails,
      // but in a production environment, we might use a queue (RabbitMQ) for retries.
    }
  }

  async sendResetPasswordEmail(email: string, token: string): Promise<void> {
    const frontendUrl = this.configService.get<string>(
      'FRONTEND_URL',
      'http://localhost:3000',
    );
    const resetLink = `${frontendUrl}/reset-password?token=${token}`;

    try {
      await this.transporter.sendMail({
        from: this.configService.get<string>(
          'SMTP_FROM',
          '"EventHub" <noreply@eventhub.local>',
        ),
        to: email,
        subject: 'Reset Password EventHub',
        html: `
          <h1>Reset Password</h1>
          <p>Seseorang telah meminta reset password untuk akun Anda.</p>
          <p>Jika ini bukan Anda, silakan abaikan email ini.</p>
          <p>Untuk mereset password, silakan klik tautan di bawah ini:</p>
          <a href="${resetLink}">${resetLink}</a>
          <p><strong>Tautan ini berlaku selama 1 jam.</strong></p>
        `,
      });
      this.logger.log(`Reset password email sent to ${email}`);
    } catch (error) {
      this.logger.error(
        `Failed to send reset password email to ${email}`,
        error.stack,
      );
    }
  }

  async sendEmail(options: {
    to: string;
    subject: string;
    html: string;
  }): Promise<void> {
    try {
      await this.transporter.sendMail({
        from: this.configService.get<string>(
          'SMTP_FROM',
          '"EventHub" <noreply@eventhub.local>',
        ),
        to: options.to,
        subject: options.subject,
        html: options.html,
      });
      this.logger.log(`Email sent to ${options.to}`);
    } catch (error) {
      this.logger.error(`Failed to send email to ${options.to}`, error.stack);
      throw error;
    }
  }
}

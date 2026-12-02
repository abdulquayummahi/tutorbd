import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createTransport, Transporter } from 'nodemailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly transport: Transporter | null = null;

  constructor(private readonly config: ConfigService) {
    const host = config.get<string>('SMTP_HOST');
    if (host) {
      const user = config.get<string>('SMTP_USER');
      const port = Number(config.get('SMTP_PORT') || 587);
      this.transport = createTransport({
        host,
        port,
        secure: port === 465,
        auth: user
          ? { user, pass: config.get<string>('SMTP_PASSWORD') }
          : undefined,
      });
    }
  }

  // A failed email must never undo the action that caused it.
  async send(to: string, subject: string, text: string) {
    if (!this.transport) return;
    try {
      await this.transport.sendMail({
        from: this.config.get<string>('MAIL_FROM'),
        to,
        subject,
        text,
      });
    } catch (error) {
      this.logger.error(`Email was not sent: ${String(error)}`);
    }
  }
}

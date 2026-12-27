import { env } from 'src/shared/config/env';
import { MailSender } from 'src/modules/messages/domain/mail-sender.port';
import { ContactMessage } from 'src/modules/messages/domain/message.entity';
import { contactConfirmation } from 'src/modules/messages/infrastructure/mail/templates/contact-confirmation.template';
import { contactNotification } from 'src/modules/messages/infrastructure/mail/templates/contact-notification.template';
import { MailContent } from 'src/modules/messages/infrastructure/mail/templates/mail-layout';

const BREVO_URL = 'https://api.brevo.com/v3/smtp/email';
const TIMEOUT_MS = 10_000;

interface Address {
  name: string;
  email: string;
}

const OWNER = 'Roberto Loza';

export class BrevoMailSender implements MailSender {
  sendContactNotification(message: ContactMessage): Promise<void> {
    return this.send(contactNotification(message), {
      senderName: `Portafolio de ${OWNER}`,
      to: { name: OWNER, email: env.MAIL_TO },
      replyTo: { name: `${message.firstName} ${message.lastName}`, email: message.email },
    });
  }

  sendContactConfirmation(message: ContactMessage): Promise<void> {
    return this.send(contactConfirmation(message), {
      senderName: OWNER,
      to: { name: `${message.firstName} ${message.lastName}`, email: message.email },
      replyTo: { name: OWNER, email: env.MAIL_TO },
    });
  }

  private async send(
    { subject, html, text }: MailContent,
    { senderName, to, replyTo }: { senderName: string; to: Address; replyTo: Address },
  ): Promise<void> {
    if (!env.BREVO_API_KEY || !env.MAIL_FROM || !env.MAIL_TO) {
      throw new Error('Faltan BREVO_API_KEY, MAIL_FROM o MAIL_TO');
    }

    const res = await fetch(BREVO_URL, {
      method: 'POST',
      headers: { 'api-key': env.BREVO_API_KEY, 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({
        sender: { name: senderName, email: env.MAIL_FROM },
        to: [to],
        replyTo,
        subject,
        htmlContent: html,
        textContent: text,
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    if (!res.ok) throw new Error(`Brevo respondió ${res.status}: ${await res.text()}`);
  }
}

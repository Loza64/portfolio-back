import { ContactMessage } from 'src/modules/messages/domain/message.entity';

export interface MailSender {
  sendContactNotification(message: ContactMessage): Promise<void>;
  sendContactConfirmation(message: ContactMessage): Promise<void>;
}

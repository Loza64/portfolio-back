import { ContactMessage } from 'src/modules/messages/domain/message.entity';
import { MessageRepository } from 'src/modules/messages/domain/message.repository';
import { MailSender } from 'src/shared/infrastructure/mail/domain/mail-sender.port';
import { CreateMessageDto } from 'src/modules/messages/application/create-message.dto';
import { errorLog } from 'src/shared/logger/logger';

export class CreateMessageUseCase {
  constructor(
    private readonly messageRepository: MessageRepository,
    private readonly mailSender: MailSender,
  ) { }

  async execute(input: CreateMessageDto): Promise<ContactMessage> {
    const message = new ContactMessage(
      crypto.randomUUID(),
      input.firstName,
      input.lastName,
      input.phone,
      input.email,
      input.message,
      input.language,
    );

    const saved = await this.messageRepository.save(message);
    void this.sendMails(saved);
    return saved;
  }

  private async sendMails(message: ContactMessage): Promise<void> {
    const results = await Promise.allSettled([
      this.mailSender.sendContactNotification(message),
      this.mailSender.sendContactConfirmation(message),
    ]);
    for (const result of results) {
      if (result.status === 'rejected') errorLog('No se pudo enviar un correo de contacto: %O', result.reason);
    }
  }
}

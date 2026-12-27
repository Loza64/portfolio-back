import { ContactMessage } from 'src/modules/messages/domain/message.entity';

export interface MessageRepository {
  save(message: ContactMessage): Promise<ContactMessage>;
}

import { Schema, Types, model } from 'mongoose';
import { DEFAULT_MESSAGE_LANGUAGE, MESSAGE_LANGUAGES, MessageLanguage } from 'src/modules/messages/domain/message.entity';

export interface MessageDocument {
  _id: Types.ObjectId;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  message: string;
  language?: MessageLanguage;
  createdAt: Date;
}

const messageSchema = new Schema<MessageDocument>(
  {
    firstName: { type: String, required: true, maxlength: 100 },
    lastName: { type: String, required: true, maxlength: 100 },
    phone: { type: String, required: true, maxlength: 100 },
    email: { type: String, required: true, maxlength: 100 },
    message: { type: String, required: true, maxlength: 500 },
    language: { type: String, enum: MESSAGE_LANGUAGES, default: DEFAULT_MESSAGE_LANGUAGE },
    createdAt: { type: Date, default: () => new Date() },
  },
  { versionKey: false },
);

export const MessageModel = model<MessageDocument>('Message', messageSchema);

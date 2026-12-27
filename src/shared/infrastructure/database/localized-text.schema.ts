import { Schema } from 'mongoose';
import { LocalizedText } from 'src/shared/domain/localized-text';

export const localizedText = (maxlength: number) => ({
  type: new Schema<LocalizedText>(
    {
      es: { type: String, required: true, maxlength },
      en: { type: String, required: true, maxlength },
    },
    { _id: false },
  ),
  required: true,
});

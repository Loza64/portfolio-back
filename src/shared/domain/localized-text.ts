export interface LocalizedText {
  es: string;
  en: string;
}

export const toLocalizedText = (value: LocalizedText | string): LocalizedText =>
  typeof value === 'string' ? { es: value, en: value } : { es: value.es, en: value.en };

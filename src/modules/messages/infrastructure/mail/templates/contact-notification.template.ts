import { ContactMessage } from 'src/modules/messages/domain/message.entity';
import { buttons, escapeHtml, heading, link, MailContent, mailLayout } from 'src/modules/messages/infrastructure/mail/templates/mail-layout';

const LANGUAGES = { es: 'Español', en: 'Inglés' };
const LOCAL_PHONE_LENGTH = 8;

const formatDate = (date: Date): string =>
  new Intl.DateTimeFormat('es-SV', { dateStyle: 'long', timeStyle: 'short', timeZone: 'America/El_Salvador' }).format(date);

const whatsappUrl = (phone: string): string => {
  const digits = phone.replace(/\D/g, '');
  return `https://wa.me/${digits.length === LOCAL_PHONE_LENGTH ? `503${digits}` : digits}`;
};

const row = (label: string, value: string, last = false): string => {
  const border = last ? '' : 'border-bottom:1px solid #d1d9e0;';
  return `<tr>
    <td class="label" width="120" style="padding:10px 0;${border}font-size:14px;color:#59636e;">${label}</td>
    <td style="padding:10px 0;${border}font-size:14px;word-break:break-word;">${value}</td>
  </tr>`;
};

export const contactNotification = (message: ContactMessage): MailContent => {
  const name = `${message.firstName} ${message.lastName}`;
  const date = formatDate(message.createdAt);
  const language = LANGUAGES[message.language];
  const subject = `${name} te escribió desde tu portafolio`;
  const replyUrl = `mailto:${message.email}?subject=${encodeURIComponent(
    message.language === 'en' ? 'Your message to Roberto Loza' : 'Tu mensaje a Roberto Loza',
  )}`;

  return {
    subject,
    text: [
      `${name} te escribió (${date})`,
      message.message,
      `Correo: ${message.email}\nTeléfono: ${message.phone}\nIdioma: ${language}`,
      `WhatsApp: ${whatsappUrl(message.phone)}`,
      `Si respondes este correo, le llega directo a ${message.firstName}.`,
    ].join('\n\n'),
    html: mailLayout({
      language: 'es',
      title: subject,
      preview: message.message.slice(0, 120),
      fileName: 'contacto.ts',
      body: `${heading(`${name} te escribió`)}
      <p style="margin:6px 0 24px;font-size:13px;color:#59636e;">${escapeHtml(date)}</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td bgcolor="#f6f8fa" style="background:#f6f8fa;border:1px solid #d1d9e0;border-radius:6px;padding:20px;font-size:15px;line-height:1.65;word-break:break-word;">${escapeHtml(message.message).replace(/\r?\n/g, '<br>')}</td>
      </tr></table>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:18px 0 24px;">
        ${row('Correo', link(message.email, `mailto:${message.email}`))}
        ${row('Teléfono', escapeHtml(message.phone))}
        ${row('Idioma', language, true)}
      </table>
      ${buttons({ label: 'Responder por correo', url: replyUrl }, { label: 'Escribir por WhatsApp', url: whatsappUrl(message.phone) })}`,
      footer: `<span style="font-family:Consolas,Menlo,'Courier New',monospace;font-size:13px;color:#4b7a36;">// Si respondes este correo, le llega directo a ${escapeHtml(message.firstName)}.</span>`,
    }),
  };
};

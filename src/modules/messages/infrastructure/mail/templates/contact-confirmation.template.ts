import { ContactMessage } from 'src/modules/messages/domain/message.entity';
import { buttons, escapeHtml, heading, link, MailContent, mailLayout } from 'src/modules/messages/infrastructure/mail/templates/mail-layout';

const SITE = 'loza-portfolio.vercel.app';
const SITE_URL = `https://${SITE}`;
const WHATSAPP_URL = 'https://wa.me/50376263182';
const LINKEDIN_URL = 'https://www.linkedin.com/in/roberto-loza-257542221/';
const GITHUB_URL = 'https://github.com/Loza64';
const PHOTO_URL =
  'https://res.cloudinary.com/loza-dev/image/upload/c_fill,g_face,w_120,h_120,f_jpg,q_auto/v1798331457/roberto-loza_dzsgsz.jpg';
const ROLE = 'Full Stack Engineer · El Salvador';

const copies = {
  es: {
    subject: (name: string) => `Recibí tu mensaje, ${name}`,
    fileName: 'gracias.ts',
    heading: (name: string) => `Hola, ${name}. Recibí tu mensaje.`,
    thanks: 'Gracias por escribirme. Voy a leerlo con calma y te respondo a este correo.',
    urgent: 'Si prefieres hablarlo ya, o quieres agregar algo, escríbeme por WhatsApp.',
    whatsapp: 'Abrir WhatsApp',
    projects: 'Ver mis proyectos',
    site: 'Portafolio',
    footer: `Recibes este correo porque alguien puso tu dirección en el formulario de ${SITE}. Si no fuiste tú, puedes ignorarlo.`,
  },
  en: {
    subject: (name: string) => `I got your message, ${name}`,
    fileName: 'thanks.ts',
    heading: (name: string) => `Hi ${name}, I got your message.`,
    thanks: 'Thanks for writing. I will read it carefully and reply to this email.',
    urgent: 'If you would rather talk now, or want to add something, message me on WhatsApp.',
    whatsapp: 'Open WhatsApp',
    projects: 'See my projects',
    site: 'Portfolio',
    footer: `You are receiving this because someone entered your address in the contact form at ${SITE}. If it was not you, you can ignore it.`,
  },
};

export const contactConfirmation = ({ firstName, language }: ContactMessage): MailContent => {
  const copy = copies[language];
  const subject = copy.subject(firstName);

  return {
    subject,
    text: [
      copy.heading(firstName),
      copy.thanks,
      copy.urgent,
      `WhatsApp: ${WHATSAPP_URL}`,
      `Roberto Loza\n${ROLE}\n${SITE_URL}`,
      copy.footer,
    ].join('\n\n'),
    html: mailLayout({
      language,
      title: subject,
      preview: copy.thanks,
      fileName: copy.fileName,
      body: `${heading(copy.heading(firstName))}
      <p style="margin:24px 0 14px;">${copy.thanks}</p>
      <p style="margin:0 0 24px;">${copy.urgent}</p>
      ${buttons({ label: copy.whatsapp, url: WHATSAPP_URL }, { label: copy.projects, url: `${SITE_URL}/projects` })}
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:12px;border-top:1px solid #d1d9e0;"><tr>
        <td width="60" valign="middle" style="padding:20px 16px 12px 0;"><img src="${PHOTO_URL}" width="60" height="60" alt="Roberto Loza" style="display:block;width:60px;height:60px;border:0;border-radius:12px;"></td>
        <td valign="middle" style="padding:20px 0 12px;font-size:13px;line-height:1.6;color:#59636e;">
          <strong style="font-size:15px;color:#0d1117;">Roberto Loza</strong><br>
          ${escapeHtml(ROLE)}<br>
          ${link(copy.site, SITE_URL)} &nbsp; ${link('LinkedIn', LINKEDIN_URL)} &nbsp; ${link('GitHub', GITHUB_URL)}
        </td>
      </tr></table>`,
      footer: copy.footer,
    }),
  };
};

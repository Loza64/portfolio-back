import { env } from 'src/shared/config/env';
import { ContactMessage, MessageLanguage } from 'src/modules/messages/domain/message.entity';
import { BrevoMailSender } from 'src/modules/messages/infrastructure/mail/brevo-mail.sender';

describe('BrevoMailSender', () => {
  const original = { ...env };
  const fetchMock = jest.spyOn(globalThis, 'fetch');
  const message = (language: MessageLanguage, text = 'Necesito una tienda en línea.', phone = '+503 7000-0000') =>
    new ContactMessage('1', 'Ana', 'Paz', phone, 'ana@example.com', text, language, new Date('2026-12-27T04:32:00Z'));
  const sent = () => JSON.parse(fetchMock.mock.lastCall?.[1]?.body as string);

  beforeEach(() => {
    Object.assign(env, { BREVO_API_KEY: 'clave', MAIL_FROM: 'yo@example.com', MAIL_TO: 'buzon@example.com' });
    fetchMock.mockReset().mockImplementation(async () => new Response('{}', { status: 201 }));
  });
  afterAll(() => {
    Object.assign(env, original);
    fetchMock.mockRestore();
  });

  it('el aviso llega al dueño y se responde a quien escribio', async () => {
    await new BrevoMailSender().sendContactNotification(message('es'));
    expect(fetchMock.mock.lastCall?.[1]?.headers).toMatchObject({ 'api-key': 'clave' });
    expect(sent()).toMatchObject({
      sender: { email: 'yo@example.com' },
      to: [{ email: 'buzon@example.com' }],
      replyTo: { email: 'ana@example.com' },
      subject: 'Ana Paz te escribió desde tu portafolio',
    });
    expect(sent().htmlContent).toContain('https://wa.me/50370000000');
    expect(sent().htmlContent).toContain('26 de diciembre de 2026');
    expect(sent().textContent).toContain('Necesito una tienda en línea.');
  });

  it('agrega el codigo de pais a un telefono local', async () => {
    await new BrevoMailSender().sendContactNotification(message('es', undefined, '7000-0000'));
    expect(sent().htmlContent).toContain('https://wa.me/50370000000');
  });

  it('no deja pasar HTML del mensaje', async () => {
    await new BrevoMailSender().sendContactNotification(message('es', '<img src=x onerror=alert(1)>\nsegunda linea'));
    expect(sent().htmlContent).not.toContain('<img src=x');
    expect(sent().htmlContent).toContain('<br>segunda linea');
  });

  it.each([
    ['es', 'Recibí tu mensaje, Ana'],
    ['en', 'I got your message, Ana'],
  ] as const)('la confirmacion en %s va a quien escribio, sin repetir su mensaje', async (language, subject) => {
    await new BrevoMailSender().sendContactConfirmation(message(language));
    expect(sent()).toMatchObject({ to: [{ email: 'ana@example.com' }], replyTo: { email: 'buzon@example.com' }, subject });
    expect(sent().htmlContent + sent().textContent).not.toContain('Necesito una tienda');
  });

  it('informa el motivo si Brevo rechaza el envio o falta la configuracion', async () => {
    fetchMock.mockImplementation(async () => new Response('{"message":"Key not found"}', { status: 401 }));
    await expect(new BrevoMailSender().sendContactNotification(message('es'))).rejects.toThrow('401: {"message":"Key not found"}');
    env.BREVO_API_KEY = '';
    await expect(new BrevoMailSender().sendContactNotification(message('es'))).rejects.toThrow('BREVO_API_KEY');
  });
});

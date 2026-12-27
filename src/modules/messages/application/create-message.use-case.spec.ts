import { CreateMessageUseCase } from 'src/modules/messages/application/create-message.use-case';
import { MessageRepository } from 'src/modules/messages/domain/message.repository';
import { MailSender } from 'src/shared/infrastructure/mail/domain/mail-sender.port';

describe('CreateMessageUseCase', () => {
  const dto = {
    firstName: 'Roberto',
    lastName: 'Loza',
    email: 'roberto@example.com',
    phone: '+50370000000',
    message: 'Este es un mensaje de prueba con suficiente longitud.',
  };
  const repo = (): jest.Mocked<MessageRepository> => ({
    findAll: jest.fn(),
    save: jest.fn().mockImplementation((m) => Promise.resolve(m)),
  });
  const mails = (): jest.Mocked<MailSender> => ({
    sendContactNotification: jest.fn().mockResolvedValue(undefined),
    sendContactConfirmation: jest.fn().mockResolvedValue(undefined),
  });

  it('guarda el mensaje y envia el aviso y la confirmacion', async () => {
    const [repository, mailSender] = [repo(), mails()];
    const result = await new CreateMessageUseCase(repository, mailSender).execute({ ...dto, language: 'en' });
    expect(repository.save).toHaveBeenCalledTimes(1);
    expect(result.language).toBe('en');
    expect(mailSender.sendContactNotification).toHaveBeenCalledWith(result);
    expect(mailSender.sendContactConfirmation).toHaveBeenCalledWith(result);
  });

  it('usa español si no se indica el idioma', async () => {
    expect((await new CreateMessageUseCase(repo(), mails()).execute(dto)).language).toBe('es');
  });

  it('responde sin esperar a que salgan los correos', async () => {
    const mailSender = mails();
    mailSender.sendContactNotification.mockReturnValue(new Promise(() => undefined));
    await expect(new CreateMessageUseCase(repo(), mailSender).execute(dto)).resolves.toBeDefined();
  });

  it('si un correo falla, el otro sale y el mensaje queda guardado', async () => {
    const mailSender = mails();
    mailSender.sendContactNotification.mockRejectedValue(new Error('Brevo caido'));
    await expect(new CreateMessageUseCase(repo(), mailSender).execute(dto)).resolves.toBeDefined();
    expect(mailSender.sendContactConfirmation).toHaveBeenCalledTimes(1);
  });
});

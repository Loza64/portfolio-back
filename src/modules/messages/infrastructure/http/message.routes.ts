import { Router } from 'express';
import { messagesLimiter } from 'src/shared/middlewares/rate-limit.middleware';
import { validateDTO } from 'src/shared/middlewares/validate-dto.middleware';
import { CreateMessageDto } from 'src/modules/messages/application/dto/create-message.dto';
import { MessageController } from 'src/modules/messages/infrastructure/http/message.controller';

export const buildMessageRouter = (controller: MessageController): Router => {
  const router = Router();

  router.post('/', messagesLimiter, validateDTO(CreateMessageDto), controller.create);

  return router;
};

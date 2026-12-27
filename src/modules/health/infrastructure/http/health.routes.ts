import { Router } from 'express';
import { requireAdmin } from 'src/shared/middlewares/require-admin.middleware';
import { getCircuitBreakersStatus } from 'src/shared/infrastructure/resilience/circuit-breaker.registry';

const router = Router();

router.get('/hello', (_req, res) => {
  res.status(200).json({ message: 'hello server' });
});

router.get('/circuit-breakers', requireAdmin, (_req, res) => {
  res.status(200).json({ data: getCircuitBreakersStatus() });
});

export default router;

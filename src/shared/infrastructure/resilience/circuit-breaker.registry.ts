import CircuitBreaker from 'opossum';
import { env } from 'src/shared/config/env';
import { AppError } from 'src/shared/domain/app-error';
import { errorLog } from 'src/shared/logger/logger';

const UNAVAILABLE_MESSAGE =
  'El servicio de almacenamiento de imágenes no está disponible en este momento. Intenta de nuevo en unos segundos.';

const isClientError = (err: unknown): boolean => err instanceof AppError && err.kind !== 'unavailable';

const statusOf = <A extends unknown[], R>(name: string, breaker: CircuitBreaker<A, R>) => {
  const { fires, successes, failures, rejects, timeouts, latencyMean } = breaker.stats;
  return {
    name,
    state: breaker.halfOpen ? 'halfOpen' : breaker.opened ? 'open' : 'closed',
    enabled: breaker.enabled,
    stats: { fires, successes, failures, rejects, timeouts, latencyMeanMs: latencyMean },
  };
};

const breakers = new Map<string, () => ReturnType<typeof statusOf>>();

export const protect = <A extends unknown[], R>(
  name: string,
  action: (...args: A) => Promise<R>,
  timeoutMs: number,
): ((...args: A) => Promise<R>) => {
  const breaker = new CircuitBreaker<A, R>(action, {
    name,
    timeout: timeoutMs,
    errorThresholdPercentage: env.CIRCUIT_BREAKER.errorThresholdPercentage,
    resetTimeout: env.CIRCUIT_BREAKER.resetTimeoutMs,
    volumeThreshold: env.CIRCUIT_BREAKER.volumeThreshold,
    rollingCountTimeout: env.CIRCUIT_BREAKER.samplingDurationMs,
    errorFilter: isClientError,
  });
  breaker.on('open', () => errorLog('[%s] OPEN: cortando llamadas', name));
  breaker.on('halfOpen', () => errorLog('[%s] HALF-OPEN: probando con la siguiente llamada', name));
  breaker.on('close', () => errorLog('[%s] CLOSED: llamadas normales de nuevo', name));
  breakers.set(name, () => statusOf(name, breaker));

  return async (...args: A): Promise<R> => {
    try {
      return await breaker.fire(...args);
    } catch (err) {
      if (isClientError(err)) throw err;
      errorLog('[%s] llamada fallida: %O', name, err);
      throw new AppError('unavailable', UNAVAILABLE_MESSAGE);
    }
  };
};

export const getCircuitBreakersStatus = () =>
  [...breakers.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([, getStatus]) => getStatus());

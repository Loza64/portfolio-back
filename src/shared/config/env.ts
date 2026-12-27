import { config } from 'dotenv';

config({ quiet: true });

const int = (value: string | undefined, fallback: number): number => {
  const n = Number(value);
  return value && Number.isFinite(n) ? n : fallback;
};

export const env = {
  PORT: Number(process.env.PORT) || 8000,
  ORIGIN: process.env.ORIGIN,
  NODE_ENV: process.env.NODE_ENV ?? 'development',
  isDev: (process.env.NODE_ENV ?? 'development') === 'development',

  TRUST_PROXY: int(process.env.TRUST_PROXY, 1),
  ADMIN_API_KEY: process.env.ADMIN_API_KEY ?? '',

  MONGO_URI: process.env.MONGO_URI ?? '',

  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME ?? '',
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY ?? '',
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET ?? '',
  CLOUDINARY_FOLDER: process.env.CLOUDINARY_FOLDER || 'PORTFOLIO',

  CIRCUIT_BREAKER: {
    timeoutMs: int(process.env.CIRCUIT_BREAKER_TIMEOUT_MS, 8_000),
    uploadTimeoutMs: int(process.env.CIRCUIT_BREAKER_UPLOAD_TIMEOUT_MS, 60_000),
    errorThresholdPercentage: int(process.env.CIRCUIT_BREAKER_ERROR_THRESHOLD_PERCENTAGE, 50),
    resetTimeoutMs: int(process.env.CIRCUIT_BREAKER_RESET_TIMEOUT_MS, 15_000),
    volumeThreshold: int(process.env.CIRCUIT_BREAKER_VOLUME_THRESHOLD, 5),
    samplingDurationMs: int(process.env.CIRCUIT_BREAKER_SAMPLING_DURATION_MS, 10_000),
  },

  ORPHAN_UPLOADS_CLEANUP: {
    enabled: process.env.ORPHAN_UPLOADS_CLEANUP_ENABLED !== 'false',
    cron: process.env.ORPHAN_UPLOADS_CLEANUP_CRON || '*/15 * * * *',
    minAgeMinutes: int(process.env.ORPHAN_UPLOADS_CLEANUP_MIN_AGE_MINUTES, 30),
  },

  MAIL_HOST: process.env.MAIL_HOST ?? '',
  MAIL_PORT: Number(process.env.MAIL_PORT) || 465,
  MAIL_USER: process.env.MAIL_USER ?? '',
  MAIL_PASS: process.env.MAIL_PASS ?? '',
  MAIL_TO: process.env.MAIL_TO ?? process.env.MAIL_USER ?? '',
};

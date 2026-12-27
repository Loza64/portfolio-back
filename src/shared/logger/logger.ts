import debug from 'debug';
import { env } from 'src/shared/config/env';

if (env.NODE_ENV === 'production' && !process.env.DEBUG) debug.enable('nodets:*');

export const serverLog = debug('nodets:[server]');
export const socketLog = debug('nodets:[socket]');
export const errorLog = debug('nodets:[error]');
export const databaseLog = debug('nodets:[database]');
export const inputLog = debug('nodets:[input]');

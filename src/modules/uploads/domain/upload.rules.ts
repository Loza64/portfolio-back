export const MAX_FILES_PER_REQUEST = 10;
export const MAX_FILE_SIZE_MB = 10;
export const DEFAULT_TAG = 'general';

export const ALLOWED_IMAGE_TYPES: Readonly<Record<string, string>> = {
  'image/jpeg': 'jpeg',
  'image/jpg': 'jpeg',
  'image/pjpeg': 'jpeg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
  'image/svg+xml': 'svg',
};

const PLACEHOLDER_TRANSFORMATION = 'w_40,e_blur:1000,q_auto:low,f_auto';

export const buildPlaceholderUrl = (secureUrl: string, resourceType: string): string | null => {
  if (!secureUrl || resourceType.toLowerCase() !== 'image') return null;

  const marker = '/image/upload/';
  const index = secureUrl.indexOf(marker);
  if (index < 0) return null;

  const cut = index + marker.length;
  return `${secureUrl.slice(0, cut)}${PLACEHOLDER_TRANSFORMATION}/${secureUrl.slice(cut)}`;
};

export const normalizeTags = (tags: unknown): string[] => {
  const values = Array.isArray(tags) ? tags : tags === undefined || tags === null ? [] : [tags];
  const seen = new Map<string, string>();
  for (const tag of values.flatMap((v) => String(v).split(','))) {
    const clean = tag.trim();
    if (clean && !seen.has(clean.toLowerCase())) seen.set(clean.toLowerCase(), clean);
  }
  return seen.size > 0 ? [...seen.values()] : [DEFAULT_TAG];
};

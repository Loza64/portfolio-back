import sharp from 'sharp';
import { encode } from 'blurhash';
import { ImagePlaceholderGenerator } from 'src/modules/uploads/domain/image-placeholder.port';

const MAX_DECODE_PIXELS = 50_000_000;
const SAMPLE_SIZE = 32;
const COMPONENTS_X = 4;
const COMPONENTS_Y = 3;

export class SharpImagePlaceholderGenerator implements ImagePlaceholderGenerator {
  async detectFormat(image: Buffer): Promise<string | null> {
    try {
      const { format, compression } = await sharp(image, { limitInputPixels: false }).metadata();
      if (format === 'heif') return compression === 'av1' ? 'avif' : 'heic';
      return format ?? null;
    } catch {
      return null;
    }
  }

  async computeBlurhash(image: Buffer): Promise<string | null> {
    try {
      const { data, info } = await sharp(image, { limitInputPixels: MAX_DECODE_PIXELS })
        .autoOrient()
        .resize(SAMPLE_SIZE, SAMPLE_SIZE, { fit: 'inside' })
        .toColourspace('srgb')
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });

      return encode(new Uint8ClampedArray(data), info.width, info.height, COMPONENTS_X, COMPONENTS_Y);
    } catch {
      return null;
    }
  }
}

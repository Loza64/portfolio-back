import sharp from 'sharp';
import { decode } from 'blurhash';
import { SharpImagePlaceholderGenerator } from 'src/modules/uploads/infrastructure/media/sharp-image-placeholder.generator';

describe('SharpImagePlaceholderGenerator', () => {
  const generator = new SharpImagePlaceholderGenerator();
  const halves = sharp({ create: { width: 60, height: 40, channels: 3, background: '#e02020' } }).composite([
    { input: { create: { width: 60, height: 20, channels: 3, background: '#1428dc' } }, top: 20, left: 0 },
  ]);

  it('respeta la rotacion EXIF de las fotos de celular', async () => {
    const upright = await halves.clone().png().toBuffer();
    const rotated = await sharp(await sharp(upright).rotate(270).toBuffer()).withMetadata({ orientation: 6 }).jpeg().toBuffer();

    const pixels = decode((await generator.computeBlurhash(rotated)) as string, 8, 8);
    const [top, bottom] = [pixels.slice(0, 4), pixels.slice(-4)];
    expect(top[0]).toBeGreaterThan(top[2]);
    expect(bottom[2]).toBeGreaterThan(bottom[0]);
  });

  it.each(['jpeg', 'png', 'webp', 'gif', 'avif'] as const)('reconoce y procesa %s', async (format) => {
    const image = await halves.clone().toFormat(format).toBuffer();
    expect(await generator.detectFormat(image)).toBe(format);
    expect(await generator.computeBlurhash(image)).toHaveLength(28);
  });

  it('devuelve null si no es una imagen', async () => {
    expect(await generator.detectFormat(Buffer.from('hola'))).toBeNull();
    expect(await generator.computeBlurhash(Buffer.from('hola'))).toBeNull();
  });
});

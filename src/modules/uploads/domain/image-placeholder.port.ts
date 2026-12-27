export interface ImagePlaceholderGenerator {
  detectFormat(image: Buffer): Promise<string | null>;
  computeBlurhash(image: Buffer): Promise<string | null>;
}

export interface UploadUsage {
  isInUse(uploadId: string): Promise<boolean>;
  findOrphanIds(olderThan: Date): Promise<string[]>;
}

import multer from 'multer';
import { MAX_FILE_SIZE_MB, MAX_FILES_PER_REQUEST } from 'src/modules/uploads/domain/upload.rules';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE_MB * 1024 * 1024 },
});

export const uploadImage = upload.single('file');
export const uploadImages = upload.array('files', MAX_FILES_PER_REQUEST);

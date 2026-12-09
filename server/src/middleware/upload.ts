import multer from 'multer';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { env } from '../lib/env.js';

const publicDir = path.join(env.UPLOAD_DIR, 'public');
const privateDir = path.join(env.UPLOAD_DIR, 'private');

fs.mkdirSync(publicDir, { recursive: true });
fs.mkdirSync(privateDir, { recursive: true });

const ALLOWED_IMAGE_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_PDF_MIME = new Set(['application/pdf']);
const ALLOWED_VIDEO_MIME = new Set(['video/mp4', 'video/webm']);

function createStorage(targetDir: string) {
  return multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, targetDir),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase() || '.bin';
      cb(null, `${crypto.randomUUID()}${ext}`);
    }
  });
}

export const uploadPublicImage = multer({
  storage: createStorage(publicDir),
  limits: { fileSize: 3 * 1024 * 1024 }, // 3 MB
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_IMAGE_MIME.has(file.mimetype)) cb(null, true);
    else cb(new Error('Only JPG, PNG, and WebP images up to 3 MB are allowed'));
  }
});

export const uploadPublicPdf = multer({
  storage: createStorage(publicDir),
  limits: { fileSize: 50 * 1024 * 1024 }, // 50 MB
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_PDF_MIME.has(file.mimetype)) cb(null, true);
    else cb(new Error('Only PDF files up to 50 MB are allowed'));
  }
});

export const uploadPrivatePdf = multer({
  storage: createStorage(privateDir),
  limits: { fileSize: 50 * 1024 * 1024 }, // 50 MB
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_PDF_MIME.has(file.mimetype)) cb(null, true);
    else cb(new Error('Only PDF files up to 50 MB are allowed'));
  }
});

export const uploadPublicVideo = multer({
  storage: createStorage(publicDir),
  limits: { fileSize: 20 * 1024 * 1024 }, // 20 MB
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_VIDEO_MIME.has(file.mimetype)) cb(null, true);
    else cb(new Error('Only MP4/WebM videos up to 20 MB are allowed'));
  }
});

export { publicDir, privateDir };

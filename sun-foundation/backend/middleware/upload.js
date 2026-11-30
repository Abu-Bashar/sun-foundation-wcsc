const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const env = require('../config/env');
const { AppError } = require('./errorHandler');

const ensureDir = (dirPath) => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
};

ensureDir(env.uploadDir);
['images', 'resources', 'submissions', 'avatars'].forEach((sub) =>
  ensureDir(path.join(env.uploadDir, sub))
);

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

const ALLOWED_DOC_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
  'application/zip',
]);

const createStorage = (subdir = 'images') =>
  multer.diskStorage({
    destination: (_req, _file, cb) => {
      const targetDir = path.join(env.uploadDir, subdir);
      ensureDir(targetDir);
      cb(null, targetDir);
    },
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname || '').toLowerCase().replace(/[^a-z0-9.]/g, '');
      const safeExt = ext || '.bin';
      const unique = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${safeExt}`;
      cb(null, unique);
    },
  });

const imageUpload = multer({
  storage: createStorage('images'),
  limits: { fileSize: env.maxFileSizeMb * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_IMAGE_TYPES.has(file.mimetype)) {
      return cb(new AppError('Only JPG, PNG, and WEBP images are allowed.', 400));
    }
    return cb(null, true);
  },
});

const documentUpload = (subdir = 'resources') =>
  multer({
    storage: createStorage(subdir),
    limits: { fileSize: env.maxFileSizeMb * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
      if (!ALLOWED_DOC_TYPES.has(file.mimetype)) {
        return cb(
          new AppError(
            'Unsupported file type. Allowed: PDF, DOC, DOCX, TXT, ZIP, JPG, PNG, WEBP.',
            400
          )
        );
      }
      return cb(null, true);
    },
  });

module.exports = {
  imageUpload,
  documentUpload,
};

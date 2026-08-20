import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { authenticate } from '../middleware/auth.js';
import {
  uploadDocument,
  getUserDocuments,
  getDocumentById,
  deleteDocument,
  updateDocument,
  downloadDocument,
  shareDocument,
  makeDocumentPublic,
  processDocumentAI
} from '../controllers/documentController.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Configure multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadsDir = path.join(__dirname, '../../uploads');
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB limit
  },
  fileFilter: (req, file, cb) => {
    // Allow common document and image types
    const allowedMimes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'text/plain',
      'text/csv',
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp'
    ];

    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type'));
    }
  }
});

const router = express.Router();

// All document routes require authentication
router.use(authenticate);

// Upload document
router.post('/upload', upload.single('file'), uploadDocument);

// Get user's documents
router.get('/', getUserDocuments);

// Get document by ID
router.get('/:id', getDocumentById);

// Update document
router.put('/:id', updateDocument);

// Delete document
router.delete('/:id', deleteDocument);

// Download document
router.get('/:id/download', downloadDocument);

// Share document
router.post('/:id/share', shareDocument);

// Make document public
router.post('/:id/make-public', makeDocumentPublic);

// Process with AI
router.post('/:id/process', processDocumentAI);

export default router;

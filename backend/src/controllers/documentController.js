import Document from '../models/Document.js';
import { validateFile } from '../middleware/validation.js';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.join(__dirname, '../../uploads');

// Ensure uploads directory exists
const ensureUploadsDir = async () => {
  try {
    await fs.mkdir(uploadsDir, { recursive: true });
  } catch (err) {
    console.error('Error creating uploads directory:', err);
  }
};

ensureUploadsDir();

/**
 * Upload a new document
 * @route POST /api/documents/upload
 */
export const uploadDocument = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const { description, documentType, tags } = req.body;
    
    // Validate file
    const fileValidation = validateFile(req.file);
    if (!fileValidation.valid) {
      // Clean up uploaded file
      await fs.unlink(req.file.path).catch(() => {});
      return res.status(400).json({
        success: false,
        message: fileValidation.error
      });
    }

    const document = new Document({
      uploadedBy: req.user.id,
      fileName: req.file.filename,
      originalName: req.file.originalname,
      filePath: req.file.path,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      documentType: documentType || 'other',
      description,
      tags: tags ? (typeof tags === 'string' ? tags.split(',').map(t => t.trim()) : tags) : [],
      status: 'uploaded'
    });

    await document.save();

    res.status(201).json({
      success: true,
      message: 'Document uploaded successfully',
      data: document
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get user's documents
 * @route GET /api/documents
 */
export const getUserDocuments = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, documentType, sortBy = '-createdAt' } = req.query;
    
    const filter = { uploadedBy: req.user.id };
    
    if (documentType && documentType !== 'all') {
      filter.documentType = documentType;
    }

    const skip = (page - 1) * limit;
    
    const documents = await Document.find(filter)
      .sort(sortBy)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Document.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: {
        documents,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / limit),
          hasNextPage: page * limit < total,
          hasPrevPage: page > 1
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get document by ID
 * @route GET /api/documents/:id
 */
export const getDocumentById = async (req, res, next) => {
  try {
    const document = await Document.findById(req.params.id)
      .populate('uploadedBy', 'email organizationName fullName');

    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found'
      });
    }

    // Check access
    const userId = req.user.id.toString();
    if (
      document.uploadedBy._id.toString() !== userId &&
      !document.isPublic &&
      !document.sharedWith.includes(userId)
    ) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    res.status(200).json({
      success: true,
      data: document
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete document
 * @route DELETE /api/documents/:id
 */
export const deleteDocument = async (req, res, next) => {
  try {
    const document = await Document.findById(req.params.id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found'
      });
    }

    // Check ownership
    if (document.uploadedBy.toString() !== req.user.id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this document'
      });
    }

    // Delete file
    try {
      await fs.unlink(document.filePath);
    } catch (err) {
      console.error('Error deleting file:', err);
    }

    await Document.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Document deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update document metadata
 * @route PUT /api/documents/:id
 */
export const updateDocument = async (req, res, next) => {
  try {
    const { description, documentType, tags, isPublic } = req.body;
    
    const document = await Document.findById(req.params.id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found'
      });
    }

    // Check ownership
    if (document.uploadedBy.toString() !== req.user.id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this document'
      });
    }

    // Update fields
    if (description !== undefined) document.description = description;
    if (documentType !== undefined) document.documentType = documentType;
    if (tags !== undefined) {
      document.tags = typeof tags === 'string' ? tags.split(',').map(t => t.trim()) : tags;
    }
    if (isPublic !== undefined) document.isPublic = isPublic;

    await document.save();

    res.status(200).json({
      success: true,
      message: 'Document updated successfully',
      data: document
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Download document
 * @route GET /api/documents/:id/download
 */
export const downloadDocument = async (req, res, next) => {
  try {
    const document = await Document.findById(req.params.id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found'
      });
    }

    // Check access
    const userId = req.user.id.toString();
    if (
      document.uploadedBy.toString() !== userId &&
      !document.isPublic &&
      !document.sharedWith.includes(userId)
    ) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Increment download count
    await document.incrementDownload();

    // Send file
    res.download(document.filePath, document.originalName);
  } catch (error) {
    next(error);
  }
};

/**
 * Share document with user
 * @route POST /api/documents/:id/share
 */
export const shareDocument = async (req, res, next) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required'
      });
    }

    const document = await Document.findById(req.params.id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found'
      });
    }

    // Check ownership
    if (document.uploadedBy.toString() !== req.user.id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to share this document'
      });
    }

    // Add user to sharedWith if not already there
    if (!document.sharedWith.includes(userId)) {
      document.sharedWith.push(userId);
      await document.save();
    }

    res.status(200).json({
      success: true,
      message: 'Document shared successfully',
      data: document
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Make document public
 * @route POST /api/documents/:id/make-public
 */
export const makeDocumentPublic = async (req, res, next) => {
  try {
    const document = await Document.findById(req.params.id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found'
      });
    }

    // Check ownership
    if (document.uploadedBy.toString() !== req.user.id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to modify this document'
      });
    }

    document.isPublic = true;
    await document.save();

    res.status(200).json({
      success: true,
      message: 'Document is now public',
      data: document
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Process document with AI
 * @route POST /api/documents/:id/process
 */
export const processDocumentAI = async (req, res, next) => {
  try {
    const document = await Document.findById(req.params.id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found'
      });
    }

    // Check ownership
    if (document.uploadedBy.toString() !== req.user.id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to process this document'
      });
    }

    if (document.aiProcessed) {
      return res.status(400).json({
        success: false,
        message: 'Document already processed'
      });
    }

    // Mark as processing
    document.status = 'processing';
    await document.save();

    // TODO: Implement actual AI processing here
    // This would use the aiService to parse document content
    // and extract needs or other relevant data

    res.status(200).json({
      success: true,
      message: 'Document processing started',
      data: document
    });
  } catch (error) {
    next(error);
  }
};

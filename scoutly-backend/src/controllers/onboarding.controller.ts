import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';
import multer from 'multer';
import path from 'path';
import crypto from 'crypto';
import emailService from '../services/email.service';
import fs from 'fs/promises';

const prisma = new PrismaClient();
const APP_URL = process.env.APP_URL || 'http://localhost:5173';

// Configure multer for document uploads
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const uploadDir = 'uploads/onboarding/';
    try {
      await fs.mkdir(uploadDir, { recursive: true });
      cb(null, uploadDir);
    } catch (error) {
      cb(error as Error, uploadDir);
    }
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}`;
    cb(null, `${uniqueSuffix}-${file.originalname}`);
  },
});

const allowedTypes = /\.(pdf|doc|docx)$/i;

export const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const ext = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mime = file.mimetype === 'application/pdf' || 
                 file.mimetype === 'application/msword' ||
                 file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    
    if (ext && mime) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF, DOC, and DOCX files are allowed'));
    }
  },
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
});

// Separate storage for signed documents
const signedStorage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const uploadDir = 'uploads/onboarding/signed/';
    try {
      await fs.mkdir(uploadDir, { recursive: true });
      cb(null, uploadDir);
    } catch (error) {
      cb(error as Error, uploadDir);
    }
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}`;
    cb(null, `${uniqueSuffix}-${file.originalname}`);
  },
});

export const uploadSigned = multer({
  storage: signedStorage,
  fileFilter: (req, file, cb) => {
    const ext = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mime = file.mimetype === 'application/pdf' || 
                 file.mimetype === 'application/msword' ||
                 file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    
    if (ext && mime) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF, DOC, and DOCX files are allowed'));
    }
  },
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
});

// Helper to ensure job access
const ensureJobAccess = async (jobId: string, consultancyId: string) => {
  const job = await prisma.job.findFirst({
    where: {
      id: jobId,
      consultancyId,
    },
  });

  if (!job) {
    throw new Error('JOB_NOT_FOUND');
  }

  return job;
};

// Generate unique token
const generateToken = () => {
  return crypto.randomBytes(32).toString('hex');
};

// Upload document for job onboarding
export const uploadDocument = async (req: AuthRequest, res: Response) => {
  try {
    const { jobId } = req.params;
    const { type } = req.body;

    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    if (!type || !['CONTRACT', 'OFFER_LETTER', 'POLICY', 'OTHER'].includes(type)) {
      return res.status(400).json({ error: 'Invalid document type' });
    }

    await ensureJobAccess(jobId, req.user!.consultancyId);

    // In production, upload to cloud storage (S3, etc.) and get URL
    // For now, using local file path
    const fileUrl = `/uploads/onboarding/${req.file.filename}`;

    const document = await prisma.onboardingDocument.create({
      data: {
        jobId,
        name: req.file.originalname,
        type,
        url: fileUrl,
        size: req.file.size,
        uploadedBy: req.user!.id,
      },
    });

    res.json({ document });
  } catch (error: any) {
    console.error('Upload document error:', error);
    if (error.message === 'JOB_NOT_FOUND') {
      return res.status(404).json({ error: 'Job not found' });
    }
    res.status(500).json({ error: 'Failed to upload document' });
  }
};

// Get all documents for job
export const getDocuments = async (req: AuthRequest, res: Response) => {
  try {
    const { jobId } = req.params;

    await ensureJobAccess(jobId, req.user!.consultancyId);

    const documents = await prisma.onboardingDocument.findMany({
      where: { jobId },
      orderBy: { uploadedAt: 'desc' },
    });

    res.json({ documents });
  } catch (error: any) {
    console.error('Get documents error:', error);
    if (error.message === 'JOB_NOT_FOUND') {
      return res.status(404).json({ error: 'Job not found' });
    }
    res.status(500).json({ error: 'Failed to get documents' });
  }
};

// Delete document
export const deleteDocument = async (req: AuthRequest, res: Response) => {
  try {
    const { jobId, documentId } = req.params;

    await ensureJobAccess(jobId, req.user!.consultancyId);

    const document = await prisma.onboardingDocument.findFirst({
      where: {
        id: documentId,
        jobId,
      },
    });

    if (!document) {
      return res.status(404).json({ error: 'Document not found' });
    }

    // Delete file from filesystem
    try {
      const filePath = path.join(process.cwd(), document.url.replace(/^\//, ''));
      await fs.unlink(filePath);
    } catch (fileError) {
      console.warn('Failed to delete file:', fileError);
    }

    await prisma.onboardingDocument.delete({
      where: { id: documentId },
    });

    res.json({ success: true });
  } catch (error: any) {
    console.error('Delete document error:', error);
    if (error.message === 'JOB_NOT_FOUND') {
      return res.status(404).json({ error: 'Job not found' });
    }
    res.status(500).json({ error: 'Failed to delete document' });
  }
};

// Create onboarding form for job
export const createForm = async (req: AuthRequest, res: Response) => {
  try {
    const { jobId } = req.params;

    await ensureJobAccess(jobId, req.user!.consultancyId);

    // Check if form already exists
    let form = await prisma.jobOnboardingForm.findUnique({
      where: { jobId },
    });

    if (form) {
      return res.json({
        formId: form.id,
        formUrl: `${APP_URL}/onboarding/${form.token}`,
      });
    }

    // Create new form
    const token = generateToken();
    const formUrl = `${APP_URL}/onboarding/${token}`;

    form = await prisma.jobOnboardingForm.create({
      data: {
        jobId,
        formUrl,
        token,
        status: 'ACTIVE',
      },
    });

    res.json({
      formId: form.id,
      formUrl: form.formUrl,
    });
  } catch (error: any) {
    console.error('Create form error:', error);
    if (error.message === 'JOB_NOT_FOUND') {
      return res.status(404).json({ error: 'Job not found' });
    }
    res.status(500).json({ error: 'Failed to create form' });
  }
};

// Get form details
export const getForm = async (req: AuthRequest, res: Response) => {
  try {
    const { jobId } = req.params;

    await ensureJobAccess(jobId, req.user!.consultancyId);

    const form = await prisma.jobOnboardingForm.findUnique({
      where: { jobId },
    });

    if (!form) {
      return res.status(404).json({ error: 'Form not found' });
    }

    res.json({ form });
  } catch (error: any) {
    console.error('Get form error:', error);
    if (error.message === 'JOB_NOT_FOUND') {
      return res.status(404).json({ error: 'Job not found' });
    }
    res.status(500).json({ error: 'Failed to get form' });
  }
};

// Send onboarding email to candidates
export const sendOnboardingEmail = async (req: AuthRequest, res: Response) => {
  try {
    const { jobId } = req.params;
    const { candidateIds, formUrl, message } = req.body;

    if (!candidateIds || !Array.isArray(candidateIds) || candidateIds.length === 0) {
      return res.status(400).json({ error: 'candidateIds array is required' });
    }

    if (!formUrl) {
      return res.status(400).json({ error: 'formUrl is required' });
    }

    await ensureJobAccess(jobId, req.user!.consultancyId);

    const job = await prisma.job.findUnique({
      where: { id: jobId },
      select: { title: true },
    });

    // Get candidates
    const candidates = await prisma.candidate.findMany({
      where: {
        id: { in: candidateIds },
        jobId,
        consultancyId: req.user!.consultancyId,
      },
    });

    if (candidates.length === 0) {
      return res.status(404).json({ error: 'No valid candidates found' });
    }

    // Get documents for the job
    const documents = await prisma.onboardingDocument.findMany({
      where: { jobId },
    });

    let sent = 0;
    let failed = 0;

    // Send email to each candidate and create submission record
    for (const candidate of candidates) {
      try {
        // Generate unique token for this candidate
        const token = generateToken();

        // Create submission record
        await prisma.onboardingFormSubmission.create({
          data: {
            candidateId: candidate.id,
            jobId,
            formData: {},
            status: 'PENDING',
            token,
          },
        });

        // Build email content
        const documentsList = documents.length > 0
          ? `<ul>${documents.map(doc => `<li>${doc.name}</li>`).join('')}</ul>`
          : '<p>No documents attached.</p>';

        const emailHtml = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2>Welcome to ${job?.title || 'Our Team'}!</h2>
            <p>Dear ${candidate.name},</p>
            <p>${message || 'We are excited to have you join our team! Please complete the onboarding form to get started.'}</p>
            <p><strong>Please review the following documents:</strong></p>
            ${documentsList}
            <p style="margin: 30px 0;">
              <a href="${formUrl}?token=${token}" 
                 style="background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; display: inline-block;">
                Complete Onboarding Form
              </a>
            </p>
            <p>Or copy and paste this link into your browser:</p>
            <p style="color: #666; font-size: 12px;">${formUrl}?token=${token}</p>
            <p>Best regards,<br>HR Team</p>
          </div>
        `;

        await emailService.sendEmail({
          to: candidate.email,
          subject: `Onboarding Form - ${job?.title || 'Welcome'}`,
          html: emailHtml,
        });

        sent++;
      } catch (error) {
        console.error(`Failed to send email to ${candidate.email}:`, error);
        failed++;
      }
    }

    res.json({ sent, failed });
  } catch (error: any) {
    console.error('Send onboarding email error:', error);
    if (error.message === 'JOB_NOT_FOUND') {
      return res.status(404).json({ error: 'Job not found' });
    }
    res.status(500).json({ error: 'Failed to send emails' });
  }
};

// Get all form submissions for job
export const getSubmissions = async (req: AuthRequest, res: Response) => {
  try {
    const { jobId } = req.params;

    await ensureJobAccess(jobId, req.user!.consultancyId);

    const submissions = await prisma.onboardingFormSubmission.findMany({
      where: { jobId },
      include: {
        candidate: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ submissions });
  } catch (error: any) {
    console.error('Get submissions error:', error);
    if (error.message === 'JOB_NOT_FOUND') {
      return res.status(404).json({ error: 'Job not found' });
    }
    res.status(500).json({ error: 'Failed to get submissions' });
  }
};

// Get form data for candidate (public route)
export const getOnboardingFormByToken = async (req: Request, res: Response) => {
  try {
    const { token } = req.params;

    // Find submission by token
    const submission = await prisma.onboardingFormSubmission.findUnique({
      where: { token },
      include: {
        candidate: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        job: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });

    if (!submission) {
      return res.status(404).json({ error: 'Form not found or invalid token' });
    }

    // Get form and documents
    const form = await prisma.jobOnboardingForm.findUnique({
      where: { jobId: submission.jobId },
    });

    if (!form) {
      return res.status(404).json({ error: 'Form not found' });
    }

    const documents = await prisma.onboardingDocument.findMany({
      where: { jobId: submission.jobId },
    });

    res.json({
      form: {
        id: form.id,
        formUrl: form.formUrl,
        status: form.status,
      },
      documents: documents.map(doc => ({
        id: doc.id,
        name: doc.name,
        type: doc.type,
        url: doc.url,
        size: doc.size,
      })),
      candidate: submission.candidate,
      job: submission.job,
      submission: {
        id: submission.id,
        status: submission.status,
        submittedAt: submission.submittedAt,
      },
    });
  } catch (error) {
    console.error('Get onboarding form by token error:', error);
    res.status(500).json({ error: 'Failed to get form' });
  }
};

// Submit onboarding form (public route)
export const submitOnboardingForm = async (req: Request, res: Response) => {
  try {
    const { token } = req.params;
    const { formData, signedDocuments } = req.body;

    if (!formData) {
      return res.status(400).json({ error: 'formData is required' });
    }

    // Find submission by token
    const submission = await prisma.onboardingFormSubmission.findUnique({
      where: { token },
      include: {
        candidate: true,
      },
    });

    if (!submission) {
      return res.status(404).json({ error: 'Form not found or invalid token' });
    }

    if (submission.status === 'SUBMITTED') {
      return res.status(400).json({ error: 'Form already submitted' });
    }

    // Handle file uploads for signed documents
    let signedDocumentUrls: string[] = [];
    if (req.files && Array.isArray(req.files)) {
      const files = req.files as Express.Multer.File[];
      signedDocumentUrls = files.map(file => `/uploads/onboarding/signed/${file.filename}`);
    }

    // Update submission
    const updatedSubmission = await prisma.onboardingFormSubmission.update({
      where: { id: submission.id },
      data: {
        formData,
        signedDocuments: signedDocumentUrls.length > 0 ? signedDocumentUrls : signedDocuments || [],
        status: 'SUBMITTED',
        submittedAt: new Date(),
      },
    });

    // Update candidate
    await prisma.candidate.update({
      where: { id: submission.candidateId },
      data: {
        onboardingFormSubmitted: true,
        onboardingFormSubmittedAt: new Date(),
      },
    });

    res.json({
      success: true,
      submissionId: updatedSubmission.id,
    });
  } catch (error) {
    console.error('Submit onboarding form error:', error);
    res.status(500).json({ error: 'Failed to submit form' });
  }
};


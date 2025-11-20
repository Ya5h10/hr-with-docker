import { Router } from 'express';
import {
  uploadDocument,
  getDocuments,
  deleteDocument,
  createForm,
  getForm,
  sendOnboardingEmail,
  getSubmissions,
  getOnboardingFormByToken,
  submitOnboardingForm,
  upload,
  uploadSigned,
} from '../controllers/onboarding.controller';
import { authenticate, hasPermission } from '../middleware/auth';

const router = Router();

// Public routes (no auth required)
router.get('/onboarding/:token', getOnboardingFormByToken);
router.post('/onboarding/:token/submit', uploadSigned.array('signedDocuments', 10), submitOnboardingForm);

// Protected routes (require auth)
router.post(
  '/jobs/:jobId/onboarding/documents',
  authenticate,
  hasPermission(['JOB_EDIT']),
  upload.single('file'),
  uploadDocument
);
router.get(
  '/jobs/:jobId/onboarding/documents',
  authenticate,
  hasPermission(['JOB_VIEW']),
  getDocuments
);
router.delete(
  '/jobs/:jobId/onboarding/documents/:documentId',
  authenticate,
  hasPermission(['JOB_EDIT']),
  deleteDocument
);
router.post(
  '/jobs/:jobId/onboarding/form',
  authenticate,
  hasPermission(['JOB_EDIT']),
  createForm
);
router.get(
  '/jobs/:jobId/onboarding/form',
  authenticate,
  hasPermission(['JOB_VIEW']),
  getForm
);
router.post(
  '/jobs/:jobId/onboarding/send-email',
  authenticate,
  hasPermission(['JOB_EDIT']),
  sendOnboardingEmail
);
router.get(
  '/jobs/:jobId/onboarding/submissions',
  authenticate,
  hasPermission(['JOB_VIEW']),
  getSubmissions
);

export default router;


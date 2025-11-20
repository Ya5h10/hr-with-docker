import express from 'express';
import { body } from 'express-validator';
import { authenticate, hasPermission } from '../middleware/auth';
import * as interviewController from '../controllers/interview.controller';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Get all interviews
router.get(
  '/',
  hasPermission(['INTERVIEW_VIEW']),
  interviewController.getInterviews
);

// Get interview by ID
router.get(
  '/:id',
  hasPermission(['INTERVIEW_VIEW']),
  interviewController.getInterviewById
);

// Schedule interview
router.post(
  '/',
  hasPermission(['INTERVIEW_SCHEDULE']),
  [
    body('candidateId').notEmpty().withMessage('Candidate ID is required'),
    body('jobId').notEmpty().withMessage('Job ID is required'),
    body('type').isIn(['PHONE_SCREEN', 'VIDEO', 'ONSITE', 'TECHNICAL', 'BEHAVIORAL', 'PANEL', 'FINAL', 'CULTURE_FIT']).withMessage('Invalid interview type'),
    body('scheduledAt').isISO8601().withMessage('Valid scheduled date is required'),
    body('duration').isInt({ min: 15, max: 480 }).withMessage('Duration must be between 15 and 480 minutes'),
  ],
  interviewController.scheduleInterview
);

// Update interview
router.put(
  '/:id',
  hasPermission(['INTERVIEW_RESCHEDULE']),
  interviewController.updateInterview
);

// Cancel interview
router.post(
  '/:id/cancel',
  hasPermission(['INTERVIEW_CANCEL']),
  interviewController.cancelInterview
);

// Submit feedback
router.post(
  '/:id/feedback',
  hasPermission(['INTERVIEW_FEEDBACK']),
  [
    body('rating').isFloat({ min: 0, max: 5 }).withMessage('Rating must be between 0 and 5'),
    body('decision').isIn(['strong_yes', 'yes', 'maybe', 'no', 'strong_no']).withMessage('Invalid decision'),
  ],
  interviewController.submitFeedback
);

export default router;


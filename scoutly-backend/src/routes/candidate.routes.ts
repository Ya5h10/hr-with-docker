import { Router } from 'express';
import { body } from 'express-validator';
import {
  getCandidates,
  getCandidateById,
  createCandidate,
  updateCandidate,
  deleteCandidate,
  updateCandidateStage,
  getCandidateActivities,
  addNote,
  scoreCandidate
} from '../controllers/candidate.controller';
import { authenticate, hasPermission } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Get all candidates (with filters)
router.get('/', hasPermission(['CANDIDATE_VIEW']), getCandidates);

// Get candidate by ID
router.get('/:id', hasPermission(['CANDIDATE_VIEW']), getCandidateById);

// Create candidate
router.post(
  '/',
  hasPermission(['CANDIDATE_CREATE']),
  [
    body('email').isEmail(),
    body('name').notEmpty(),
    body('jobId').notEmpty().withMessage('jobId is required'),
    body('pipelineStage')
      .optional()
      .isString()
      .withMessage('pipelineStage must be a string')
  ],
  createCandidate
);

// Update candidate
router.put('/:id', hasPermission(['CANDIDATE_EDIT']), updateCandidate);

// Delete candidate
router.delete('/:id', hasPermission(['CANDIDATE_DELETE']), deleteCandidate);

// Update candidate stage
router.patch(
  '/:id/stage',
  hasPermission(['CANDIDATE_STAGE_UPDATE']),
  [body('stage').notEmpty().isString()],
  updateCandidateStage
);

// Get candidate activities
router.get('/:id/activities', hasPermission(['CANDIDATE_VIEW']), getCandidateActivities);

// Add note
router.post(
  '/:id/notes',
  hasPermission(['CANDIDATE_EDIT']),
  [body('content').notEmpty()],
  addNote
);

// Score candidate using AI
router.post(
  '/:id/score',
  hasPermission(['CANDIDATE_EDIT']),
  scoreCandidate
);

export default router;


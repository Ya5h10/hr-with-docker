import { Router } from 'express';
import { body } from 'express-validator';
import {
  getJobs,
  getJobById,
  getJobWorkflow,
  getJobCalendar,
  createJob,
  updateJob,
  deleteJob,
  publishJob,
  unpublishJob,
  updateJobSourceMethod,
  getJobStats,
  fetchCandidatesFromSheet
} from '../controllers/job.controller';
import { authenticate, hasPermission } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Get all jobs
router.get('/', hasPermission(['JOB_VIEW']), getJobs);

// Job stats KPI
router.get('/stats', hasPermission(['JOB_VIEW']), getJobStats);

// Calendar events across jobs
router.get('/calendar/events', hasPermission(['JOB_VIEW']), getJobCalendar);

// Get job by ID
router.get('/:id', hasPermission(['JOB_VIEW']), getJobById);

// Get job workflow details
router.get('/:id/workflow', hasPermission(['JOB_VIEW']), getJobWorkflow);

// Create job
router.post(
  '/',
  hasPermission(['JOB_CREATE']),
  [
    body('title').notEmpty(),
    body('description').notEmpty(),
    body('location').notEmpty()
  ],
  createJob
);

// Update job
router.put('/:id', hasPermission(['JOB_EDIT']), updateJob);
router.patch('/:id', hasPermission(['JOB_EDIT']), updateJob);

// Delete job
router.delete('/:id', hasPermission(['JOB_DELETE']), deleteJob);

// Publish job
router.post('/:id/publish', hasPermission(['JOB_PUBLISH']), publishJob);

// Unpublish job
router.post('/:id/unpublish', hasPermission(['JOB_PUBLISH']), unpublishJob);

// Update source method
router.patch(
  '/:id/source-method',
  hasPermission(['JOB_EDIT']),
  [body('sourceMethod').notEmpty()],
  updateJobSourceMethod
);

// Fetch candidates from Google Sheets
router.post('/:id/fetch-candidates', hasPermission(['JOB_EDIT']), fetchCandidatesFromSheet);

export default router;


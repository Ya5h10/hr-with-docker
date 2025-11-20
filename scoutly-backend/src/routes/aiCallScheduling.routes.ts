import { Router } from 'express';
import {
  generateAICallSchedulingLink,
  getAICallSchedulingDetails,
  bookAICallSlot,
  rescheduleAICallSlot,
} from '../controllers/aiCallScheduling.controller';
import { authenticate, hasPermission } from '../middleware/auth';

const router = Router();

// Protected routes
router.post(
  '/ai-calls/:callId/generate-scheduling-link',
  authenticate,
  hasPermission(['JOB_EDIT']),
  generateAICallSchedulingLink
);

// Public routes (no auth)
router.get('/ai-call/:token', getAICallSchedulingDetails);
router.post('/ai-call/:token/book', bookAICallSlot);
router.post('/ai-call/:token/reschedule', rescheduleAICallSlot);

export default router;


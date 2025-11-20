import { Router } from 'express';
import {
  confirmBooking,
  createAvailabilitySlot,
  deleteAvailabilitySlot,
  getBookingDetails,
  getJobAvailability,
  rescheduleBooking,
  sendAICallInvite,
  sendInterviewInvite,
} from '../controllers/schedule.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.post('/jobs/:jobId/availability', authenticate, createAvailabilitySlot);
router.get('/jobs/:jobId/availability', authenticate, getJobAvailability);
router.delete('/jobs/:jobId/availability/:slotId', authenticate, deleteAvailabilitySlot);

router.post('/jobs/:jobId/ai-calls/invite', authenticate, sendAICallInvite);
router.post('/jobs/:jobId/interviews/invite', authenticate, sendInterviewInvite);

router.get('/booking/:token', getBookingDetails);
router.post('/booking/:token/confirm', confirmBooking);
router.post('/booking/:token/reschedule', rescheduleBooking);

export default router;


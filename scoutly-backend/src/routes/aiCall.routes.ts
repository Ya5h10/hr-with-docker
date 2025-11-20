import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import {
  initiateCall,
  getAICall,
  listAICalls,
  handleVapiWebhook,
} from '../controllers/aiCall.controller';

const router = Router();

// Webhook endpoint (no auth required, uses secret verification)
router.post('/webhooks/vapi', handleVapiWebhook);

// Protected routes
router.get('/ai-calls', authenticate, listAICalls);
router.get('/ai-calls/:id', authenticate, getAICall);
router.post('/ai-calls/:id/initiate', authenticate, initiateCall);

export default router;


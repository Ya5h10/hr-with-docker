import express from 'express';
import { body } from 'express-validator';
import { authenticate, hasPermission } from '../middleware/auth';
import * as communicationController from '../controllers/communication.controller';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Get all messages
router.get(
  '/',
  hasPermission(['COMMUNICATION_VIEW']),
  communicationController.getMessages
);

// Get message by ID
router.get(
  '/:id',
  hasPermission(['COMMUNICATION_VIEW']),
  communicationController.getMessageById
);

// Get message thread for a candidate
router.get(
  '/thread/:candidateId',
  hasPermission(['COMMUNICATION_VIEW']),
  communicationController.getMessageThread
);

// Send message
router.post(
  '/',
  hasPermission(['COMMUNICATION_SEND']),
  [
    body('type').isIn(['EMAIL', 'SMS', 'WHATSAPP']).withMessage('Invalid message type'),
    body('to').notEmpty().withMessage('Recipient is required'),
    body('body').notEmpty().withMessage('Message body is required'),
  ],
  communicationController.sendMessage
);

// Update message status
router.patch(
  '/:id/status',
  hasPermission(['COMMUNICATION_VIEW']),
  communicationController.updateMessageStatus
);

// Delete message
router.delete(
  '/:id',
  hasPermission(['COMMUNICATION_SEND']),
  communicationController.deleteMessage
);

export default router;


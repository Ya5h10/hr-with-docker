import express from 'express';
import { body } from 'express-validator';
import { authenticate, hasPermission } from '../middleware/auth';
import * as creditController from '../controllers/credit.controller';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Get credit balance
router.get(
  '/balance',
  hasPermission(['CREDIT_VIEW']),
  creditController.getCreditBalance
);

// Get credit transactions
router.get(
  '/transactions',
  hasPermission(['CREDIT_VIEW']),
  creditController.getCreditTransactions
);

// Get usage statistics
router.get(
  '/usage-stats',
  hasPermission(['CREDIT_VIEW']),
  creditController.getUsageStats
);

// Purchase credits
router.post(
  '/purchase',
  hasPermission(['CREDIT_PURCHASE']),
  [
    body('amount').isInt({ min: 100 }).withMessage('Minimum purchase is 100 credits'),
  ],
  creditController.purchaseCredits
);

export default router;


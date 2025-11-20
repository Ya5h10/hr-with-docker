import express from 'express';
import { body } from 'express-validator';
import { authenticate, hasPermission } from '../middleware/auth';
import * as campaignController from '../controllers/campaign.controller';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Get all campaigns
router.get(
  '/',
  hasPermission(['CAMPAIGN_VIEW']),
  campaignController.getCampaigns
);

// Get campaign by ID
router.get(
  '/:id',
  hasPermission(['CAMPAIGN_VIEW']),
  campaignController.getCampaignById
);

// Create campaign
router.post(
  '/',
  hasPermission(['CAMPAIGN_CREATE']),
  [
    body('name').notEmpty().withMessage('Campaign name is required'),
    body('type').isIn(['EMAIL', 'SMS', 'LINKEDIN', 'WHATSAPP']).withMessage('Invalid campaign type'),
    body('content').notEmpty().withMessage('Content is required'),
    body('candidateIds').isArray().withMessage('Candidate IDs must be an array'),
  ],
  campaignController.createCampaign
);

// Update campaign
router.put(
  '/:id',
  hasPermission(['CAMPAIGN_EDIT']),
  campaignController.updateCampaign
);

// Delete campaign
router.delete(
  '/:id',
  hasPermission(['CAMPAIGN_DELETE']),
  campaignController.deleteCampaign
);

// Launch campaign
router.post(
  '/:id/launch',
  hasPermission(['CAMPAIGN_LAUNCH']),
  campaignController.launchCampaign
);

export default router;


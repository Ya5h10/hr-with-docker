import { Router } from 'express';
// Import real AI controller functions
import {
  analyzeCandidateProfile,
  calculateMatchScore,
  parseResume,
  batchParseResumes,
  semanticSearch,
  analyzeCallTranscript,
  generateCallScript,
  generateInterviewQuestions,
  generateEmail,
  predictSalary,
  extractSkills,
  upload,
} from '../controllers/ai.controller.real';
// Import remaining functions from original controller
import {
  sourceCandidates,
  getCandidateRecommendations,
  predictCandidateSuccess,
  analyzeInterviewFeedback,
  getAnalyticsInsights,
  detectDuplicates,
  getAIStatus,
} from '../controllers/ai.controller';
import { authenticate, hasPermission } from '../middleware/auth';

const router = Router();

// All AI routes require authentication
router.use(authenticate);

// Candidate analysis
router.post(
  '/analyze-candidate/:candidateId',
  hasPermission('CANDIDATE_VIEW'),
  analyzeCandidateProfile
);

router.post(
  '/match-score',
  hasPermission('CANDIDATE_VIEW'),
  calculateMatchScore
);

// Resume parsing
router.post(
  '/parse-resume',
  hasPermission('CANDIDATE_CREATE'),
  upload.single('resume'),
  parseResume
);

router.post(
  '/batch-parse-resumes',
  hasPermission('CANDIDATE_CREATE'),
  upload.array('resumes', 10),
  batchParseResumes
);

// Search
router.post(
  '/semantic-search',
  hasPermission('CANDIDATE_VIEW'),
  semanticSearch
);

// Candidate sourcing
router.post(
  '/source-candidates/:jobId',
  hasPermission('CANDIDATE_CREATE'),
  sourceCandidates
);

// Call analysis
router.get(
  '/analyze-call/:callId',
  hasPermission('CANDIDATE_VIEW'),
  analyzeCallTranscript
);

router.post(
  '/generate-call-script',
  hasPermission('CAMPAIGN_CREATE'),
  generateCallScript
);

// Recommendations
router.get(
  '/candidate-recommendations/:candidateId',
  hasPermission('CANDIDATE_VIEW'),
  getCandidateRecommendations
);

router.post(
  '/predict-success',
  hasPermission('CANDIDATE_VIEW'),
  predictCandidateSuccess
);

// Interview support
router.post(
  '/generate-interview-questions',
  hasPermission('INTERVIEW_VIEW'),
  generateInterviewQuestions
);

router.get(
  '/analyze-interview/:interviewId',
  hasPermission('INTERVIEW_VIEW'),
  analyzeInterviewFeedback
);

// Communication
router.post(
  '/generate-email',
  hasPermission('MESSAGE_SEND'),
  generateEmail
);

// Predictions
router.get(
  '/predict-salary/:candidateId',
  hasPermission('CANDIDATE_VIEW'),
  predictSalary
);

// Analytics
router.get(
  '/analytics-insights',
  hasPermission('ANALYTICS_VIEW'),
  getAnalyticsInsights
);

// Utilities
router.get(
  '/detect-duplicates/:candidateId',
  hasPermission('CANDIDATE_VIEW'),
  detectDuplicates
);

router.post(
  '/extract-skills',
  hasPermission('CANDIDATE_CREATE'),
  extractSkills
);

// Status
router.get('/status', getAIStatus);

export default router;


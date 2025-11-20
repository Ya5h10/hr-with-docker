import { Request, Response } from 'express';
import {
  PrismaClient,
  ConfidenceLevel,
  CandidatePipelineStage,
  AICategoryRating
} from '@prisma/client';
import { AuthRequest } from '../middleware/auth';
import multer from 'multer';
import path from 'path';
import emailService from '../services/email.service';

const prisma = new PrismaClient();

// Configure multer for resume uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/resumes/');
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

export const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const allowedTypes = /pdf|doc|docx/;
    const ext = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mime = allowedTypes.test(file.mimetype);
    if (ext && mime) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF and Word documents are allowed'));
    }
  },
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
});

// Mock AI functions (In production, these would call OpenAI, Anthropic, or custom ML models)
const mockAIAnalysis = (candidateData: any) => {
  return {
    scores: {
      overall: Math.floor(Math.random() * 30 + 70), // 70-100
      technical: Math.floor(Math.random() * 30 + 70),
      cultural: Math.floor(Math.random() * 30 + 70),
      experience: Math.floor(Math.random() * 30 + 70),
      communication: Math.floor(Math.random() * 30 + 70),
      confidence: Math.floor(Math.random() * 20 + 80), // 80-100
    },
    insights: [
      {
        type: 'strength',
        category: 'Technical Skills',
        title: 'Strong React expertise',
        description: `${candidateData.name} has demonstrated extensive experience with React and modern frontend technologies`,
        confidence: 0.92,
      },
      {
        type: 'recommendation',
        category: 'Next Steps',
        title: 'Schedule technical interview',
        description: 'Candidate shows promise and should proceed to technical round',
        confidence: 0.88,
      },
      {
        type: 'concern',
        category: 'Experience',
        title: 'Limited backend experience',
        description: 'Profile shows minimal backend development experience',
        confidence: 0.75,
        severity: 'low' as const,
      },
    ],
    recommendations: [
      'Schedule technical interview focusing on React and TypeScript',
      'Assess system design capabilities',
      'Verify communication skills through video interview',
    ],
    redFlags: [],
    predictions: {
      successProbability: 82,
      retentionRisk: 'low' as const,
      interviewPerformance: 'high' as const,
      onboardingTime: '2-3 weeks',
    },
    matchBreakdown: {
      skills: 88,
      experience: 75,
      location: 100,
      salary: 85,
      cultural: 80,
    },
  };
};

const mockResumeParser = (filename: string) => {
  return {
    name: 'John Doe',
    email: 'john.doe@email.com',
    phone: '+1234567890',
    location: 'San Francisco, CA',
    summary: 'Senior Full Stack Developer with 7+ years of experience in building scalable web applications.',
    skills: [
      { name: 'React', level: 9, category: 'Frontend', yearsExperience: 5 },
      { name: 'Node.js', level: 8, category: 'Backend', yearsExperience: 4 },
      { name: 'TypeScript', level: 9, category: 'Languages', yearsExperience: 4 },
      { name: 'PostgreSQL', level: 7, category: 'Database', yearsExperience: 5 },
      { name: 'AWS', level: 7, category: 'Cloud', yearsExperience: 3 },
    ],
    experience: [
      {
        company: 'Tech Corp',
        title: 'Senior Full Stack Developer',
        startDate: '2020-01',
        endDate: null,
        isCurrent: true,
        description: 'Leading development of customer-facing applications',
        achievements: [
          'Increased application performance by 40%',
          'Mentored 5 junior developers',
          'Architected microservices infrastructure',
        ],
      },
      {
        company: 'StartupXYZ',
        title: 'Full Stack Developer',
        startDate: '2017-06',
        endDate: '2019-12',
        isCurrent: false,
        description: 'Built MVP and scaled to 100k users',
        achievements: [
          'Developed core platform features',
          'Implemented CI/CD pipeline',
        ],
      },
    ],
    education: [
      {
        institution: 'University of California',
        degree: 'Bachelor of Science',
        field: 'Computer Science',
        startDate: '2013-09',
        endDate: '2017-05',
        grade: '3.8 GPA',
      },
    ],
    certifications: [
      {
        name: 'AWS Certified Solutions Architect',
        issuer: 'Amazon Web Services',
        issueDate: '2021-03',
      },
    ],
    languages: [
      { name: 'English', proficiency: 'Native' },
      { name: 'Spanish', proficiency: 'Intermediate' },
    ],
    confidence: 0.94,
  };
};

const mockCallAnalysis = () => {
  return {
    sentiment: 'positive' as const,
    sentimentScore: 0.82,
    topics: ['React experience', 'Remote work', 'Salary expectations', 'Start date'],
    keyPoints: [
      'Candidate has 5 years of React experience',
      'Looking for fully remote position',
      'Salary expectation: $120k-$140k',
      'Available to start in 2 weeks',
    ],
    technicalAssessment: [
      { skill: 'React', score: 8 },
      { skill: 'TypeScript', score: 7 },
      { skill: 'Node.js', score: 7 },
      { skill: 'System Design', score: 6 },
    ],
    communicationQuality: {
      clarity: 9,
      confidence: 8,
      articulation: 9,
      overall: 87,
    },
    interests: ['Remote work flexibility', 'Learning opportunities', 'Team culture'],
    concerns: ['Long commute if office-based', '90-day notice period'],
    quotes: [
      "I'm very passionate about frontend development",
      'I have extensive experience with React and TypeScript',
      'Looking for a company with strong engineering culture',
    ],
    redFlags: [
      {
        flag: 'Notice period is 90 days',
        severity: 'medium' as const,
      },
    ],
    recommendation: 'hire' as const,
    suggestedNextSteps: [
      'Schedule technical interview',
      'Share company culture details',
      'Discuss remote work policy',
    ],
    confidenceScore: 0.87,
  };
};

// Analyze candidate profile
export const analyzeCandidateProfile = async (req: AuthRequest, res: Response) => {
  try {
    const { candidateId } = req.params;
    const { consultancyId } = req.user!;

    const candidate = await prisma.candidate.findFirst({
      where: {
        id: candidateId,
        consultancyId,
      },
      include: {
        skills: true,
        experience: true,
        education: true,
      },
    });

    if (!candidate) {
      return res.status(404).json({ error: 'Candidate not found' });
    }

    // In production: Call OpenAI/Anthropic API with candidate data
    const analysis = mockAIAnalysis(candidate);

    // Store analysis results
    await prisma.candidate.update({
      where: { id: candidateId },
      data: {
        aiScore: analysis.scores.overall,
        lastAIAnalysis: new Date(),
      },
    });

    res.json(analysis);
  } catch (error) {
    console.error('Error analyzing candidate:', error);
    res.status(500).json({ error: 'Failed to analyze candidate' });
  }
};

// Calculate match score between candidate and job
export const calculateMatchScore = async (req: AuthRequest, res: Response) => {
  try {
    const { candidateId, jobId } = req.body;
    const { consultancyId } = req.user!;

    const [candidate, job] = await Promise.all([
      prisma.candidate.findFirst({
        where: { id: candidateId, consultancyId },
        include: { skills: true, experience: true },
      }),
      prisma.job.findFirst({
        where: { id: jobId, consultancyId },
      }),
    ]);

    if (!candidate || !job) {
      return res.status(404).json({ error: 'Candidate or job not found' });
    }

    // In production: Use ML model to calculate match
    const analysis = mockAIAnalysis(candidate);
    const overallScore = Object.values(analysis.matchBreakdown).reduce((a, b) => a + b) / 5;

    res.json({
      overallScore: Math.round(overallScore),
      breakdown: analysis.matchBreakdown,
      explanation: `This candidate is a ${overallScore >= 80 ? 'strong' : overallScore >= 60 ? 'good' : 'moderate'} match for the position based on skills, experience, and cultural fit.`,
    });
  } catch (error) {
    console.error('Error calculating match score:', error);
    res.status(500).json({ error: 'Failed to calculate match score' });
  }
};

// Parse resume
export const parseResume = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    // In production: Use AI service (OpenAI, Textract, etc.) to parse resume
    const parsedData = mockResumeParser(req.file.filename);

    // Deduct credits for resume parsing
    await prisma.creditTransaction.create({
      data: {
        consultancyId: req.user!.consultancyId,
        amount: -5, // 5 credits for resume parsing
        type: 'DEDUCTION',
        description: 'AI resume parsing',
        balance: 0, // Would calculate actual balance
      },
    });

    res.json(parsedData);
  } catch (error) {
    console.error('Error parsing resume:', error);
    res.status(500).json({ error: 'Failed to parse resume' });
  }
};

// Batch parse resumes
export const batchParseResumes = async (req: AuthRequest, res: Response) => {
  try {
    const files = req.files as Express.Multer.File[];
    if (!files || files.length === 0) {
      return res.status(400).json({ error: 'No files uploaded' });
    }

    const successful: any[] = [];
    const failed: any[] = [];

    for (const file of files) {
      try {
        const parsedData = mockResumeParser(file.filename);
        successful.push(parsedData);
      } catch (error) {
        failed.push({
          fileName: file.originalname,
          error: 'Failed to parse',
        });
      }
    }

    // Deduct credits
    const creditsUsed = successful.length * 5;
    await prisma.creditTransaction.create({
      data: {
        consultancyId: req.user!.consultancyId,
        amount: -creditsUsed,
        type: 'DEDUCTION',
        description: `Batch resume parsing (${successful.length} resumes)`,
        balance: 0,
      },
    });

    res.json({ successful, failed });
  } catch (error) {
    console.error('Error batch parsing resumes:', error);
    res.status(500).json({ error: 'Failed to batch parse resumes' });
  }
};

// Semantic search
export const semanticSearch = async (req: AuthRequest, res: Response) => {
  try {
    const { query, filters, limit = 20 } = req.body;
    const { consultancyId } = req.user!;

    // In production: Use vector database (Pinecone, Weaviate) or OpenAI embeddings
    const candidates = await prisma.candidate.findMany({
      where: {
        consultancyId,
        isActive: true,
      },
      include: {
        skills: true,
      },
      take: limit,
    });

    // Mock semantic matching
    const results = candidates.map((candidate) => ({
      candidateId: candidate.id,
      matchScore: Math.floor(Math.random() * 30 + 70), // 70-100
      matchReasons: [
        'Strong match for React skills',
        'Relevant experience in similar industry',
        'Located in preferred region',
      ],
      highlights: [
        { field: 'skills', text: 'React, TypeScript, Node.js' },
        { field: 'experience', text: '7 years in web development' },
      ],
    }));

    res.json({
      results: results.sort((a, b) => b.matchScore - a.matchScore),
      total: results.length,
      queryUnderstanding: `Searching for candidates with expertise in: ${query}`,
    });
  } catch (error) {
    console.error('Error performing semantic search:', error);
    res.status(500).json({ error: 'Failed to perform search' });
  }
};

const FIRST_NAMES = ['Avery', 'Jordan', 'Morgan', 'Taylor', 'Riley', 'Dakota', 'Skyler', 'Casey'];
const LAST_NAMES = ['Chen', 'Ramirez', 'Patel', 'Okafor', 'Santos', 'Khan', 'Nguyen', 'Olsen'];
const ROLES = ['Senior Frontend Engineer', 'Product Designer', 'Data Scientist', 'Solutions Architect'];

const pickRandom = <T,>(list: T[]): T => list[Math.floor(Math.random() * list.length)];

const slugify = (value: string) =>
  value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

const toConfidenceLevel = (score: number): ConfidenceLevel => {
  if (score >= 75) return ConfidenceLevel.HIGH;
  if (score >= 55) return ConfidenceLevel.MEDIUM;
  return ConfidenceLevel.LOW;
};

const ratingOptions: AICategoryRating[] = [
  AICategoryRating.EXCELLENT,
  AICategoryRating.STRONG,
  AICategoryRating.AVERAGE,
  AICategoryRating.IMPROVEMENT
];

const buildCategoryRatings = () => ({
  communication: pickRandom(ratingOptions),
  technicalDepth: pickRandom(ratingOptions),
  motivation: pickRandom(ratingOptions)
});

// AI candidate sourcing
export const sourceCandidates = async (req: AuthRequest, res: Response) => {
  try {
    const { jobId } = req.params;
    const { platforms, maxCandidates, filters } = req.body;
    const { consultancyId } = req.user!;

    const job = await prisma.job.findFirst({
      where: { id: jobId, consultancyId },
    });

    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    // In production: Integrate with LinkedIn API, GitHub, etc.
    const candidatesFound = Math.min(
      maxCandidates || 25,
      Math.floor(Math.random() * 40 + 15)
    );
    const creditsUsed = candidatesFound * 20; // 20 credits per sourced candidate

    // Deduct credits
    await prisma.creditTransaction.create({
      data: {
        consultancyId,
        amount: -creditsUsed,
        type: 'DEDUCTION',
        description: `AI candidate sourcing for ${job.title}`,
        balance: 0,
      },
    });

    const confidenceBreakdown: Record<ConfidenceLevel, number> = {
      HIGH: 0,
      MEDIUM: 0,
      LOW: 0
    };

    const sourcedCandidates: Array<{
      id: string;
      name: string;
      email: string;
      confidenceScore: number;
      confidenceLevel: ConfidenceLevel;
      invited: boolean;
    }> = [];

    for (let index = 0; index < candidatesFound; index += 1) {
      const name = `${pickRandom(FIRST_NAMES)} ${pickRandom(LAST_NAMES)}`;
      const confidenceScore = Math.floor(Math.random() * 45 + 45); // 45-90
      const confidenceLevel = toConfidenceLevel(confidenceScore);
      confidenceBreakdown[confidenceLevel] += 1;

      const email = `${slugify(name)}-${Date.now()}-${index}@sourced.scoutly.ai`;
      const candidate = await prisma.candidate.create({
        data: {
          email,
          name,
          source: 'AI_SOURCING',
          currentRole: pickRandom(ROLES),
          consultancyId,
          recruiterId: req.user!.id,
          jobId,
          pipelineStage: CandidatePipelineStage.NEW,
          scrapedConfidence: confidenceLevel,
          scrapedConfidenceScore: confidenceScore,
          matchScore: confidenceScore,
          stage: 'NEW'
        }
      });

      let invited = false;
      if (confidenceLevel === ConfidenceLevel.HIGH) {
        invited = true;
        await emailService.sendEmail({
          to: candidate.email,
          subject: `Quick chat about ${job.title}`,
          html: `
            <p>Hi ${candidate.name.split(' ')[0]},</p>
            <p>Our AI sourcing scout flagged your background as a strong match for <strong>${job.title}</strong>.</p>
            <p>If you're open to it, click reply and we'll share more details.</p>
            <p>— ${req.user!.name || 'Scoutly Team'}</p>
          `
        });
      }

      sourcedCandidates.push({
        id: candidate.id,
        name: candidate.name,
        email: candidate.email,
        confidenceScore,
        confidenceLevel,
        invited
      });
    }

    res.json({
      jobId,
      candidatesFound: sourcedCandidates.length,
      confidenceBreakdown,
      invitationsSent: sourcedCandidates.filter((c) => c.invited).length,
      candidates: sourcedCandidates,
      creditsUsed
    });
  } catch (error) {
    console.error('Error sourcing candidates:', error);
    res.status(500).json({ error: 'Failed to source candidates' });
  }
};

// Analyze call transcript
export const analyzeCallTranscript = async (req: AuthRequest, res: Response) => {
  try {
    const { callId } = req.params;
    const { consultancyId } = req.user!;

    // Verify call belongs to consultancy
    // const call = await prisma.call.findFirst({...});

    // In production: Use OpenAI to analyze transcript
    const analysis = mockCallAnalysis();

    const categoryRatings = buildCategoryRatings();

    await prisma.aICall.update({
      where: { id: callId },
      data: { categoricalRatings: categoryRatings }
    }).catch(() => null);

    res.json({ ...analysis, categoricalRatings: categoryRatings });
  } catch (error) {
    console.error('Error analyzing call:', error);
    res.status(500).json({ error: 'Failed to analyze call' });
  }
};

// Generate call script
export const generateCallScript = async (req: AuthRequest, res: Response) => {
  try {
    const { purpose, jobTitle, companyName, keyPoints, tone = 'professional' } = req.body;

    // In production: Use OpenAI to generate script
    const script = `
Hi [Candidate Name], this is [Your Name] from ${companyName}.

I'm reaching out regarding an exciting opportunity for a ${jobTitle} position. 
${keyPoints.join('\n')}

Would you be open to discussing this opportunity further?
    `.trim();

    res.json({
      script,
      estimatedDuration: 3, // minutes
      suggestions: [
        'Personalize the opening based on candidate background',
        'Emphasize remote work benefits if applicable',
        'Keep the call under 5 minutes for initial outreach',
      ],
    });
  } catch (error) {
    console.error('Error generating call script:', error);
    res.status(500).json({ error: 'Failed to generate call script' });
  }
};

// Get candidate recommendations
export const getCandidateRecommendations = async (req: AuthRequest, res: Response) => {
  try {
    const { candidateId } = req.params;
    const { consultancyId } = req.user!;

    const candidate = await prisma.candidate.findFirst({
      where: { id: candidateId, consultancyId },
    });

    if (!candidate) {
      return res.status(404).json({ error: 'Candidate not found' });
    }

    res.json({
      nextActions: [
        {
          action: 'Schedule technical interview',
          reason: 'Candidate shows strong technical skills',
          priority: 'high' as const,
        },
        {
          action: 'Send company information',
          reason: 'Candidate expressed interest in learning more',
          priority: 'medium' as const,
        },
      ],
      similarCandidates: [],
      jobRecommendations: [],
    });
  } catch (error) {
    console.error('Error getting recommendations:', error);
    res.status(500).json({ error: 'Failed to get recommendations' });
  }
};

// Predict candidate success
export const predictCandidateSuccess = async (req: AuthRequest, res: Response) => {
  try {
    const { candidateId, jobId } = req.body;
    const { consultancyId } = req.user!;

    // In production: Use ML model trained on historical data
    const successProbability = Math.floor(Math.random() * 30 + 65); // 65-95

    res.json({
      successProbability,
      factors: [
        {
          factor: 'Technical skills match',
          impact: 'positive' as const,
          weight: 0.35,
        },
        {
          factor: 'Years of experience',
          impact: 'positive' as const,
          weight: 0.25,
        },
        {
          factor: 'Cultural fit score',
          impact: 'positive' as const,
          weight: 0.20,
        },
        {
          factor: 'Salary expectations',
          impact: 'neutral' as const,
          weight: 0.10,
        },
        {
          factor: 'Location proximity',
          impact: 'positive' as const,
          weight: 0.10,
        },
      ],
      confidence: 0.82,
      explanation: 'Based on historical data from similar hires and candidate profile analysis.',
    });
  } catch (error) {
    console.error('Error predicting success:', error);
    res.status(500).json({ error: 'Failed to predict success' });
  }
};

// Generate interview questions
export const generateInterviewQuestions = async (req: AuthRequest, res: Response) => {
  try {
    const { candidateId, jobId, interviewType, numQuestions = 10 } = req.body;

    // In production: Use OpenAI to generate personalized questions
    const questions = [
      {
        question: 'Can you walk me through your experience with React and how you\'ve used it in production?',
        category: 'Technical',
        difficulty: 'medium' as const,
        followUps: [
          'What state management solutions have you used?',
          'How do you handle performance optimization in React?',
        ],
      },
      {
        question: 'Describe a challenging technical problem you solved recently.',
        category: 'Problem Solving',
        difficulty: 'medium' as const,
        followUps: [
          'What was your approach?',
          'What would you do differently?',
        ],
      },
      {
        question: 'How do you stay updated with the latest technologies?',
        category: 'Learning',
        difficulty: 'easy' as const,
        followUps: [
          'What resources do you use?',
          'What technology are you currently learning?',
        ],
      },
    ].slice(0, numQuestions);

    res.json({ questions });
  } catch (error) {
    console.error('Error generating questions:', error);
    res.status(500).json({ error: 'Failed to generate questions' });
  }
};

// Analyze interview feedback
export const analyzeInterviewFeedback = async (req: AuthRequest, res: Response) => {
  try {
    const { interviewId } = req.params;
    const { consultancyId } = req.user!;

    // Fetch interview feedback
    // const interview = await prisma.interview.findFirst({...});

    res.json({
      overallAssessment: 'Strong candidate with excellent technical skills and communication',
      strengths: [
        'Deep React knowledge',
        'Good problem-solving approach',
        'Strong communication skills',
      ],
      weaknesses: [
        'Limited backend experience',
        'Could improve system design skills',
      ],
      recommendation: 'hire' as const,
      confidence: 0.88,
    });
  } catch (error) {
    console.error('Error analyzing interview:', error);
    res.status(500).json({ error: 'Failed to analyze interview' });
  }
};

// Generate email using AI
export const generateEmail = async (req: AuthRequest, res: Response) => {
  try {
    const { purpose, candidateId, jobId, tone = 'professional', keyPoints = [] } = req.body;

    // In production: Use OpenAI to generate personalized email
    const templates: Record<string, { subject: string; body: string }> = {
      outreach: {
        subject: 'Exciting opportunity at [Company Name]',
        body: 'Hi [Candidate Name],\n\nI came across your profile and was impressed by your experience...',
      },
      'interview-invite': {
        subject: 'Interview invitation for [Job Title]',
        body: 'Hi [Candidate Name],\n\nWe would like to invite you for an interview...',
      },
      offer: {
        subject: 'Job offer - [Job Title]',
        body: 'Hi [Candidate Name],\n\nWe are pleased to offer you the position of...',
      },
    };

    const template = templates[purpose] || templates.outreach;

    res.json({
      ...template,
      suggestions: [
        'Personalize with specific details from candidate profile',
        'Keep email concise and actionable',
        'Include clear next steps',
      ],
    });
  } catch (error) {
    console.error('Error generating email:', error);
    res.status(500).json({ error: 'Failed to generate email' });
  }
};

// Predict salary
export const predictSalary = async (req: AuthRequest, res: Response) => {
  try {
    const { candidateId } = req.params;
    const { consultancyId } = req.user!;

    const candidate = await prisma.candidate.findFirst({
      where: { id: candidateId, consultancyId },
    });

    if (!candidate) {
      return res.status(404).json({ error: 'Candidate not found' });
    }

    // In production: Use ML model based on skills, experience, location
    const baseEstimate = 80000;
    const min = baseEstimate - 15000;
    const max = baseEstimate + 25000;

    res.json({
      estimatedRange: { min, max },
      confidence: 0.75,
      factors: [
        'Years of experience',
        'Technical skills level',
        'Location (San Francisco)',
        'Industry trends',
      ],
    });
  } catch (error) {
    console.error('Error predicting salary:', error);
    res.status(500).json({ error: 'Failed to predict salary' });
  }
};

// Get analytics insights
export const getAnalyticsInsights = async (req: AuthRequest, res: Response) => {
  try {
    const { timeRange } = req.query;
    const { consultancyId } = req.user!;

    res.json({
      insights: [
        {
          type: 'trend' as const,
          title: 'Time to hire is decreasing',
          description: 'Average time to hire decreased by 23% this month',
          actionable: false,
          priority: 'low' as const,
        },
        {
          type: 'recommendation' as const,
          title: 'Focus on LinkedIn sourcing',
          description: 'LinkedIn candidates have 34% higher success rate',
          actionable: true,
          priority: 'high' as const,
        },
      ],
      predictions: {
        nextMonthHires: 12,
        timeToHireChange: -15, // -15% improvement
        topPerformingSource: 'LinkedIn',
      },
    });
  } catch (error) {
    console.error('Error getting analytics insights:', error);
    res.status(500).json({ error: 'Failed to get insights' });
  }
};

// Detect duplicate candidates
export const detectDuplicates = async (req: AuthRequest, res: Response) => {
  try {
    const { candidateId } = req.params;
    const { consultancyId } = req.user!;

    // In production: Use fuzzy matching, embeddings, or ML
    res.json({
      possibleDuplicates: [],
    });
  } catch (error) {
    console.error('Error detecting duplicates:', error);
    res.status(500).json({ error: 'Failed to detect duplicates' });
  }
};

// Extract skills from text
export const extractSkills = async (req: AuthRequest, res: Response) => {
  try {
    const { text } = req.body;

    // In production: Use NER model or OpenAI
    const mockSkills = [
      { name: 'React', category: 'Frontend', confidence: 0.95 },
      { name: 'TypeScript', category: 'Language', confidence: 0.92 },
      { name: 'Node.js', category: 'Backend', confidence: 0.88 },
    ];

    res.json({ skills: mockSkills });
  } catch (error) {
    console.error('Error extracting skills:', error);
    res.status(500).json({ error: 'Failed to extract skills' });
  }
};

// Get AI status
export const getAIStatus = async (req: AuthRequest, res: Response) => {
  try {
    const { consultancyId } = req.user!;

    // Get usage stats
    const [resumesParsed, callsAnalyzed] = await Promise.all([
      prisma.creditTransaction.count({
        where: {
          consultancyId,
          description: { contains: 'resume parsing' },
        },
      }),
      prisma.creditTransaction.count({
        where: {
          consultancyId,
          description: { contains: 'AI call' },
        },
      }),
    ]);

    // Get credit balance
    const consultancy = await prisma.consultancy.findUnique({
      where: { id: consultancyId },
      select: { creditBalance: true },
    });

    res.json({
      modelsActive: true,
      creditsRemaining: consultancy?.creditBalance || 0,
      usageStats: {
        resumesParsed,
        callsAnalyzed,
        searchesPerformed: Math.floor(Math.random() * 100),
        candidatesSourced: Math.floor(Math.random() * 50),
      },
      lastUpdated: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error getting AI status:', error);
    res.status(500).json({ error: 'Failed to get AI status' });
  }
};

export default {
  analyzeCandidateProfile,
  calculateMatchScore,
  parseResume,
  batchParseResumes,
  semanticSearch,
  sourceCandidates,
  analyzeCallTranscript,
  generateCallScript,
  getCandidateRecommendations,
  predictCandidateSuccess,
  generateInterviewQuestions,
  analyzeInterviewFeedback,
  generateEmail,
  predictSalary,
  getAnalyticsInsights,
  detectDuplicates,
  extractSkills,
  getAIStatus,
  upload,
};


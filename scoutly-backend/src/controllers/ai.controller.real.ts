import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';
import multer from 'multer';
import path from 'path';
import { openAIService } from '../services/openai.service';
import { documentService } from '../services/document.service';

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

// Analyze candidate profile using real OpenAI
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

    // Check if OpenAI is configured
    if (!process.env.OPENAI_API_KEY) {
      return res.status(503).json({ 
        error: 'AI service not configured. Please add OPENAI_API_KEY to environment variables.' 
      });
    }

    // Use real OpenAI service
    const analysis = await openAIService.analyzeCandidateProfile({
      name: candidate.name,
      currentRole: candidate.currentRole,
      experienceYears: candidate.experienceYears,
      skills: candidate.skills,
      education: candidate.education,
      location: candidate.location,
    });

    // Store analysis results
    await prisma.candidate.update({
      where: { id: candidateId },
      data: {
        aiScore: analysis.scores.overall,
        lastAIAnalysis: new Date(),
      },
    });

    // Deduct credits
    await prisma.creditTransaction.create({
      data: {
        consultancyId,
        amount: -2, // 2 credits for AI analysis
        type: 'DEDUCTION',
        description: 'AI candidate analysis',
        balance: 0,
      },
    });

    res.json(analysis);
  } catch (error: any) {
    console.error('Error analyzing candidate:', error);
    res.status(500).json({ 
      error: 'Failed to analyze candidate',
      details: error.message 
    });
  }
};

// Calculate match score using real OpenAI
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

    if (!process.env.OPENAI_API_KEY) {
      return res.status(503).json({ 
        error: 'AI service not configured. Please add OPENAI_API_KEY to environment variables.' 
      });
    }

    // Use real OpenAI service
    const matchData = await openAIService.calculateMatchScore(
      {
        experienceYears: candidate.experienceYears,
        skills: candidate.skills,
        location: candidate.location,
      },
      {
        title: job.title,
        requiredSkills: job.requiredSkills,
        experienceRequired: job.experienceRequired,
        location: job.location,
      }
    );

    res.json(matchData);
  } catch (error: any) {
    console.error('Error calculating match score:', error);
    res.status(500).json({ 
      error: 'Failed to calculate match score',
      details: error.message 
    });
  }
};

// Parse resume using real OpenAI + document extraction
export const parseResume = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    if (!process.env.OPENAI_API_KEY) {
      return res.status(503).json({ 
        error: 'AI service not configured. Please add OPENAI_API_KEY to environment variables.' 
      });
    }

    const filePath = req.file.path;
    const mimeType = req.file.mimetype;

    // Extract text from document
    const text = await documentService.extractText(filePath, mimeType);

    if (!text || text.trim().length === 0) {
      return res.status(400).json({ error: 'Could not extract text from document' });
    }

    // Use OpenAI to parse the extracted text
    const parsedData = await openAIService.parseResumeText(text);

    // Deduct credits for resume parsing
    await prisma.creditTransaction.create({
      data: {
        consultancyId: req.user!.consultancyId,
        amount: -5, // 5 credits for resume parsing
        type: 'DEDUCTION',
        description: 'AI resume parsing',
        balance: 0,
      },
    });

    res.json(parsedData);
  } catch (error: any) {
    console.error('Error parsing resume:', error);
    res.status(500).json({ 
      error: 'Failed to parse resume',
      details: error.message 
    });
  }
};

// Batch parse resumes using real OpenAI
export const batchParseResumes = async (req: AuthRequest, res: Response) => {
  try {
    const files = req.files as Express.Multer.File[];
    if (!files || files.length === 0) {
      return res.status(400).json({ error: 'No files uploaded' });
    }

    if (!process.env.OPENAI_API_KEY) {
      return res.status(503).json({ 
        error: 'AI service not configured. Please add OPENAI_API_KEY to environment variables.' 
      });
    }

    const successful: any[] = [];
    const failed: any[] = [];

    for (const file of files) {
      try {
        const text = await documentService.extractText(file.path, file.mimetype);
        const parsedData = await openAIService.parseResumeText(text);
        successful.push(parsedData);
      } catch (error: any) {
        failed.push({
          fileName: file.originalname,
          error: error.message || 'Failed to parse',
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
  } catch (error: any) {
    console.error('Error batch parsing resumes:', error);
    res.status(500).json({ 
      error: 'Failed to batch parse resumes',
      details: error.message 
    });
  }
};

// Semantic search using real OpenAI embeddings
export const semanticSearch = async (req: AuthRequest, res: Response) => {
  try {
    const { query, filters, limit = 20 } = req.body;
    const { consultancyId } = req.user!;

    if (!process.env.OPENAI_API_KEY) {
      return res.status(503).json({ 
        error: 'AI service not configured. Please add OPENAI_API_KEY to environment variables.' 
      });
    }

    // Fetch candidates
    const candidates = await prisma.candidate.findMany({
      where: {
        consultancyId,
        isActive: true,
      },
      include: {
        skills: true,
      },
      take: 100, // Limit for performance
    });

    // Create text representations of candidates
    const candidateTexts = candidates.map((candidate) => ({
      id: candidate.id,
      text: `${candidate.name} ${candidate.currentRole} ${candidate.experienceYears} years experience. Skills: ${candidate.skills?.map((s: any) => s.name).join(', ')}. Location: ${candidate.location}`,
    }));

    // Use OpenAI embeddings for semantic search
    const searchResults = await openAIService.semanticSearch(query, candidateTexts);

    // Get top results
    const topResults = searchResults.slice(0, limit);

    // Fetch full candidate data for results
    const results = await Promise.all(
      topResults.map(async (result) => {
        const candidate = candidates.find((c) => c.id === result.candidateId);
        return {
          candidateId: result.candidateId,
          matchScore: Math.round(result.matchScore),
          matchReasons: [
            'Semantic match based on skills and experience',
            'AI-analyzed profile similarity',
            'Natural language understanding of requirements',
          ],
          highlights: [
            { field: 'skills', text: candidate?.skills?.map((s: any) => s.name).join(', ') || '' },
            { field: 'experience', text: `${candidate?.experienceYears} years in ${candidate?.currentRole}` },
          ],
        };
      })
    );

    res.json({
      results,
      total: results.length,
      queryUnderstanding: `Searching for candidates matching: ${query}`,
    });
  } catch (error: any) {
    console.error('Error performing semantic search:', error);
    res.status(500).json({ 
      error: 'Failed to perform search',
      details: error.message 
    });
  }
};

// Analyze call transcript using real OpenAI
export const analyzeCallTranscript = async (req: AuthRequest, res: Response) => {
  try {
    const { callId } = req.params;
    const { consultancyId } = req.user!;

    if (!process.env.OPENAI_API_KEY) {
      return res.status(503).json({ 
        error: 'AI service not configured. Please add OPENAI_API_KEY to environment variables.' 
      });
    }

    // In a real system, fetch the actual call transcript from database
    // For now, we'll expect it in the request body or fetch from a Call model
    const transcript = req.body.transcript || 'Sample transcript text...';

    // Use OpenAI to analyze transcript
    const analysis = await openAIService.analyzeCallTranscript(transcript);

    res.json(analysis);
  } catch (error: any) {
    console.error('Error analyzing call:', error);
    res.status(500).json({ 
      error: 'Failed to analyze call',
      details: error.message 
    });
  }
};

// Generate call script using real OpenAI
export const generateCallScript = async (req: AuthRequest, res: Response) => {
  try {
    const { purpose, jobTitle, companyName, keyPoints, tone = 'professional' } = req.body;

    if (!process.env.OPENAI_API_KEY) {
      return res.status(503).json({ 
        error: 'AI service not configured. Please add OPENAI_API_KEY to environment variables.' 
      });
    }

    const script = await openAIService.generateCallScript({
      purpose,
      jobTitle,
      companyName,
      keyPoints,
      tone,
    });

    res.json(script);
  } catch (error: any) {
    console.error('Error generating call script:', error);
    res.status(500).json({ 
      error: 'Failed to generate call script',
      details: error.message 
    });
  }
};

// Generate interview questions using real OpenAI
export const generateInterviewQuestions = async (req: AuthRequest, res: Response) => {
  try {
    const { candidateId, jobId, interviewType, numQuestions = 10 } = req.body;
    const { consultancyId } = req.user!;

    if (!process.env.OPENAI_API_KEY) {
      return res.status(503).json({ 
        error: 'AI service not configured. Please add OPENAI_API_KEY to environment variables.' 
      });
    }

    const [candidate, job] = await Promise.all([
      prisma.candidate.findFirst({
        where: { id: candidateId, consultancyId },
        include: { skills: true },
      }),
      prisma.job.findFirst({
        where: { id: jobId, consultancyId },
      }),
    ]);

    if (!candidate || !job) {
      return res.status(404).json({ error: 'Candidate or job not found' });
    }

    const questions = await openAIService.generateInterviewQuestions({
      candidateData: {
        name: candidate.name,
        experienceYears: candidate.experienceYears,
        skills: candidate.skills,
      },
      jobData: {
        title: job.title,
        requiredSkills: job.requiredSkills,
        level: job.level,
      },
      interviewType,
      numQuestions,
    });

    res.json(questions);
  } catch (error: any) {
    console.error('Error generating questions:', error);
    res.status(500).json({ 
      error: 'Failed to generate questions',
      details: error.message 
    });
  }
};

// Generate email using real OpenAI
export const generateEmail = async (req: AuthRequest, res: Response) => {
  try {
    const { purpose, candidateId, jobId, tone = 'professional', keyPoints = [] } = req.body;
    const { consultancyId } = req.user!;

    if (!process.env.OPENAI_API_KEY) {
      return res.status(503).json({ 
        error: 'AI service not configured. Please add OPENAI_API_KEY to environment variables.' 
      });
    }

    const candidate = await prisma.candidate.findFirst({
      where: { id: candidateId, consultancyId },
    });

    let job = null;
    if (jobId) {
      job = await prisma.job.findFirst({
        where: { id: jobId, consultancyId },
      });
    }

    if (!candidate) {
      return res.status(404).json({ error: 'Candidate not found' });
    }

    const consultancy = await prisma.consultancy.findUnique({
      where: { id: consultancyId },
    });

    const email = await openAIService.generateEmail({
      purpose,
      candidateName: candidate.name,
      jobTitle: job?.title,
      companyName: consultancy?.name || 'Our Company',
      tone,
      keyPoints,
    });

    res.json(email);
  } catch (error: any) {
    console.error('Error generating email:', error);
    res.status(500).json({ 
      error: 'Failed to generate email',
      details: error.message 
    });
  }
};

// Predict salary using real OpenAI
export const predictSalary = async (req: AuthRequest, res: Response) => {
  try {
    const { candidateId } = req.params;
    const { consultancyId } = req.user!;

    if (!process.env.OPENAI_API_KEY) {
      return res.status(503).json({ 
        error: 'AI service not configured. Please add OPENAI_API_KEY to environment variables.' 
      });
    }

    const candidate = await prisma.candidate.findFirst({
      where: { id: candidateId, consultancyId },
      include: { skills: true, education: true },
    });

    if (!candidate) {
      return res.status(404).json({ error: 'Candidate not found' });
    }

    const salaryPrediction = await openAIService.predictSalary({
      experienceYears: candidate.experienceYears,
      skills: candidate.skills,
      location: candidate.location,
      currentRole: candidate.currentRole,
      education: candidate.education,
    });

    res.json(salaryPrediction);
  } catch (error: any) {
    console.error('Error predicting salary:', error);
    res.status(500).json({ 
      error: 'Failed to predict salary',
      details: error.message 
    });
  }
};

// Extract skills using real OpenAI
export const extractSkills = async (req: AuthRequest, res: Response) => {
  try {
    const { text } = req.body;

    if (!process.env.OPENAI_API_KEY) {
      return res.status(503).json({ 
        error: 'AI service not configured. Please add OPENAI_API_KEY to environment variables.' 
      });
    }

    const skills = await openAIService.extractSkills(text);

    res.json(skills);
  } catch (error: any) {
    console.error('Error extracting skills:', error);
    res.status(500).json({ 
      error: 'Failed to extract skills',
      details: error.message 
    });
  }
};

// Export all other functions from the original controller
export * from './ai.controller';


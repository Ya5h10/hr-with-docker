import { Response } from 'express';
import { PrismaClient, CandidatePipelineStage, JobWorkflowStep, ConfidenceLevel } from '@prisma/client';
import { validationResult } from 'express-validator';
import { AuthRequest } from '../middleware/auth';
import { openAIService } from '../services/openai.service';

const prisma = new PrismaClient();

const JOB_STEP_PRIORITY: Record<JobWorkflowStep, number> = {
  SOURCE: 0,
  CANDIDATES: 1,
  AI_CALLS: 2,
  INTERVIEWS: 3,
  OFFER: 4
};

const PIPELINE_STAGE_TO_JOB_STEP: Record<CandidatePipelineStage, JobWorkflowStep> = {
  NEW: JobWorkflowStep.SOURCE,
  SCORED: JobWorkflowStep.CANDIDATES,
  AI_SCHEDULED: JobWorkflowStep.AI_CALLS,
  AI_COMPLETED: JobWorkflowStep.AI_CALLS,
  INTERVIEW_SCHEDULED: JobWorkflowStep.INTERVIEWS,
  INTERVIEW_COMPLETED: JobWorkflowStep.INTERVIEWS,
  OFFER: JobWorkflowStep.OFFER,
  HIRED: JobWorkflowStep.OFFER,
  REJECTED: JobWorkflowStep.CANDIDATES
};

const normalizeConfidence = (input?: string | ConfidenceLevel | null) => {
  if (!input) return undefined;
  const value = typeof input === 'string' ? input.toUpperCase() : input;
  return Object.values(ConfidenceLevel).includes(value as ConfidenceLevel)
    ? (value as ConfidenceLevel)
    : undefined;
};

// Helper function to recalculate and update job's currentStep based on all candidates
export const recalculateJobStep = async (jobId: string, consultancyId: string) => {
  const allCandidates = await prisma.candidate.findMany({
    where: {
      jobId,
      consultancyId
    },
    select: {
      pipelineStage: true
    }
  });

  // Find the most advanced pipeline stage among all candidates
  let mostAdvancedStep: JobWorkflowStep | null = null;
  let highestPriority = -1;

  allCandidates.forEach((c) => {
    const candidateStep = PIPELINE_STAGE_TO_JOB_STEP[c.pipelineStage];
    if (candidateStep) {
      const priority = JOB_STEP_PRIORITY[candidateStep];
      if (priority > highestPriority) {
        highestPriority = priority;
        mostAdvancedStep = candidateStep;
      }
    }
  });

  // Always update job's currentStep to reflect the most advanced candidate stage
  if (mostAdvancedStep) {
    await prisma.job.update({
      where: { id: jobId },
      data: { currentStep: mostAdvancedStep }
    });
  } else {
    // If no candidates have advanced stages, default to SOURCE
    await prisma.job.update({
      where: { id: jobId },
      data: { currentStep: JobWorkflowStep.SOURCE }
    });
  }
};

// Get all candidates
export const getCandidates = async (req: AuthRequest, res: Response) => {
  try {
    const {
      page = '1',
      limit = '20',
      search,
      stage,
      status,
      jobId,
      pipelineStage,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const where: any = {
      consultancyId: req.user!.consultancyId
    };

    if (search) {
      where.OR = [
        { name: { contains: search as string, mode: 'insensitive' } },
        { email: { contains: search as string, mode: 'insensitive' } },
        { currentRole: { contains: search as string, mode: 'insensitive' } }
      ];
    }

    if (stage) {
      where.stage = stage;
    }

    if (status) {
      where.status = status;
    }

    if (jobId) {
      where.jobId = jobId;
    }

    if (pipelineStage) {
      where.pipelineStage = pipelineStage;
    }

    const [candidates, total] = await Promise.all([
      prisma.candidate.findMany({
        where,
        skip,
        take: parseInt(limit as string),
        orderBy: { [sortBy as string]: sortOrder },
        include: {
          skills: true,
          recruiter: {
            select: {
              id: true,
              name: true,
              email: true
            }
          },
          job: {
            select: {
              id: true,
              title: true,
              sourceMethod: true,
              currentStep: true
            }
          }
        }
      }),
      prisma.candidate.count({ where })
    ]);

    res.json({
      candidates,
      pagination: {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        total,
        totalPages: Math.ceil(total / parseInt(limit as string))
      }
    });
  } catch (error) {
    console.error('Get candidates error:', error);
    res.status(500).json({ error: 'Failed to get candidates' });
  }
};

// Get candidate by ID
export const getCandidateById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const candidate = await prisma.candidate.findFirst({
      where: {
        id,
        consultancyId: req.user!.consultancyId
      },
      include: {
        skills: true,
        experiences: true,
        educations: true,
        certifications: true,
        languages: true,
        documents: true,
        notes: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                avatar: true
              }
            }
          },
          orderBy: { createdAt: 'desc' }
        },
        recruiter: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        job: {
          select: {
            id: true,
            title: true,
            sourceMethod: true,
            currentStep: true
          }
        }
      }
    });

    if (!candidate) {
      return res.status(404).json({ error: 'Candidate not found' });
    }

    res.json(candidate);
  } catch (error) {
    console.error('Get candidate error:', error);
    res.status(500).json({ error: 'Failed to get candidate' });
  }
};

// Create candidate
export const createCandidate = async (req: AuthRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      email,
      name,
      phone,
      currentRole,
      currentCompany,
      location,
      experience,
      resume,
      linkedin,
      skills,
      jobId,
      pipelineStage,
      source,
      scrapedConfidence,
      scrapedConfidenceScore
    } = req.body;

    if (!jobId) {
      return res.status(400).json({ error: 'jobId is required' });
    }

    const job = await prisma.job.findFirst({
      where: {
        id: jobId,
        consultancyId: req.user!.consultancyId
      },
      select: {
        id: true,
        title: true
      }
    });

    if (!job) {
      return res.status(404).json({ error: 'Job not found or inaccessible' });
    }

    const normalizedStageInput =
      typeof pipelineStage === 'string' ? pipelineStage.toUpperCase() : pipelineStage;
    const normalizedStage = normalizedStageInput &&
      Object.values(CandidatePipelineStage).includes(
        normalizedStageInput as CandidatePipelineStage
      )
      ? (normalizedStageInput as CandidatePipelineStage)
      : CandidatePipelineStage.NEW;

    const candidate = await prisma.candidate.create({
      data: {
        email,
        name,
        phone,
        currentRole,
        currentCompany,
        location,
        experience,
        resume,
        linkedin,
        consultancyId: req.user!.consultancyId,
        recruiterId: req.user!.id,
        jobId,
        pipelineStage: normalizedStage,
        source,
        scrapedConfidence: normalizeConfidence(scrapedConfidence),
        scrapedConfidenceScore: scrapedConfidenceScore ? Number(scrapedConfidenceScore) : undefined,
        ...(skills && {
          skills: {
            create: skills.map((skill: any) => ({
              name: skill.name,
              level: skill.level || 50,
              category: skill.category
            }))
          }
        })
      },
      include: {
        skills: true,
        job: {
          select: {
            id: true,
            title: true,
            currentStep: true
          }
        }
      }
    });

    // Create activity
    await prisma.activity.create({
      data: {
        type: 'status_change',
        title: 'Candidate created',
        description: `${name} was added to job ${job.title}`,
        candidateId: candidate.id,
        userId: req.user!.id
      }
    });

    // Recalculate job's currentStep based on all candidates
    await recalculateJobStep(job.id, req.user!.consultancyId);

    res.status(201).json(candidate);
  } catch (error) {
    console.error('Create candidate error:', error);
    res.status(500).json({ error: 'Failed to create candidate' });
  }
};

// Update candidate
export const updateCandidate = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const {
      jobId: nextJobId,
      pipelineStage: incomingPipelineStage,
      scrapedConfidence,
      scrapedConfidenceScore,
      ...rest
    } = req.body;

    // Verify candidate belongs to consultancy
    const existing = await prisma.candidate.findFirst({
      where: {
        id,
        consultancyId: req.user!.consultancyId
      }
    });

    if (!existing) {
      return res.status(404).json({ error: 'Candidate not found' });
    }

    const data: any = { ...rest };

    if (nextJobId && nextJobId !== existing.jobId) {
      const job = await prisma.job.findFirst({
        where: {
          id: nextJobId,
          consultancyId: req.user!.consultancyId
        }
      });

      if (!job) {
        return res.status(404).json({ error: 'Job not found or inaccessible' });
      }

      data.jobId = nextJobId;
    }

    if (incomingPipelineStage) {
      const normalizedStageInput =
        typeof incomingPipelineStage === 'string'
          ? incomingPipelineStage.toUpperCase()
          : incomingPipelineStage;
      if (
        normalizedStageInput &&
        Object.values(CandidatePipelineStage).includes(
          normalizedStageInput as CandidatePipelineStage
        )
      ) {
        data.pipelineStage = normalizedStageInput;
      }
    }

    if (scrapedConfidence !== undefined) {
      data.scrapedConfidence = scrapedConfidence === null ? null : normalizeConfidence(scrapedConfidence);
    }

    if (scrapedConfidenceScore !== undefined) {
      data.scrapedConfidenceScore =
        scrapedConfidenceScore === null ? null : Number(scrapedConfidenceScore);
    }

    const candidate = await prisma.candidate.update({
      where: { id },
      data,
      include: {
        skills: true,
        job: {
          select: {
            id: true,
            title: true,
            currentStep: true
          }
        }
      }
    });

    // Recalculate job's currentStep if pipelineStage was updated
    if (incomingPipelineStage && candidate.job) {
      await recalculateJobStep(candidate.job.id, req.user!.consultancyId);
    }

    res.json(candidate);
  } catch (error) {
    console.error('Update candidate error:', error);
    res.status(500).json({ error: 'Failed to update candidate' });
  }
};

// Delete candidate
export const deleteCandidate = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    // Verify candidate belongs to consultancy
    const existing = await prisma.candidate.findFirst({
      where: {
        id,
        consultancyId: req.user!.consultancyId
      }
    });

    if (!existing) {
      return res.status(404).json({ error: 'Candidate not found' });
    }

    await prisma.candidate.delete({ where: { id } });

    res.json({ message: 'Candidate deleted successfully' });
  } catch (error) {
    console.error('Delete candidate error:', error);
    res.status(500).json({ error: 'Failed to delete candidate' });
  }
};

// Update candidate stage
export const updateCandidateStage = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { stage } = req.body;

    if (!stage) {
      return res.status(400).json({ error: 'Stage is required' });
    }

    const normalizedStage =
      typeof stage === 'string' ? stage.toUpperCase() : stage;

    if (
      !Object.values(CandidatePipelineStage).includes(
        normalizedStage as CandidatePipelineStage
      )
    ) {
      return res.status(400).json({ error: 'Invalid stage value' });
    }

    const candidate = await prisma.candidate.update({
      where: { id },
      data: { pipelineStage: normalizedStage as CandidatePipelineStage },
      include: {
        job: {
          select: {
            id: true,
            currentStep: true
          }
        }
      }
    });

    const formattedStage = (normalizedStage as string)
      .toLowerCase()
      .split('_')
      .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
      .join(' ');

    // Create activity
    await prisma.activity.create({
      data: {
        type: 'status_change',
        title: 'Stage updated',
        description: `Moved to ${formattedStage}`,
        candidateId: id,
        userId: req.user!.id
      }
    });

    // Recalculate job's currentStep based on ALL candidates in the job
    if (candidate.job) {
      await recalculateJobStep(candidate.job.id, req.user!.consultancyId);
    }

    res.json(candidate);
  } catch (error) {
    console.error('Update stage error:', error);
    res.status(500).json({ error: 'Failed to update stage' });
  }
};

// Get candidate activities
export const getCandidateActivities = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const activities = await prisma.activity.findMany({
      where: { candidateId: id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(activities);
  } catch (error) {
    console.error('Get activities error:', error);
    res.status(500).json({ error: 'Failed to get activities' });
  }
};

// Add note
export const addNote = async (req: AuthRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const { content, isPinned } = req.body;

    const note = await prisma.note.create({
      data: {
        content,
        isPinned: isPinned || false,
        candidateId: id,
        userId: req.user!.id
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        }
      }
    });

    // Create activity
    await prisma.activity.create({
      data: {
        type: 'note',
        title: 'Note added',
        description: content.substring(0, 100),
        candidateId: id,
        userId: req.user!.id
      }
    });

    res.status(201).json(note);
  } catch (error) {
    console.error('Add note error:', error);
    res.status(500).json({ error: 'Failed to add note' });
  }
};

// Score candidate using OpenAI
export const scoreCandidate = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    // Get candidate with all related data
    const candidate = await prisma.candidate.findFirst({
      where: {
        id,
        consultancyId: req.user!.consultancyId
      },
      include: {
        skills: true,
        experiences: true,
        educations: true,
        certifications: true,
        languages: true,
        job: true
      }
    });

    if (!candidate) {
      return res.status(404).json({ error: 'Candidate not found' });
    }

    if (!candidate.job) {
      return res.status(400).json({ error: 'Candidate must be associated with a job to score' });
    }

    // Prepare candidate data for OpenAI
    const candidateData = {
      name: candidate.name,
      email: candidate.email,
      currentRole: candidate.currentRole,
      currentCompany: candidate.currentCompany,
      location: candidate.location,
      experience: candidate.experience,
      experienceYears: candidate.experience,
      linkedin: candidate.linkedin,
      resume: candidate.resume,
      skills: candidate.skills,
      experiences: candidate.experiences,
      educations: candidate.educations,
      certifications: candidate.certifications,
      languages: candidate.languages
    };

    // Prepare job data
    const jobData = {
      title: candidate.job.title,
      description: candidate.job.description,
      department: candidate.job.department,
      location: candidate.job.location,
      workLocation: candidate.job.workLocation,
      experienceLevel: candidate.job.experienceLevel,
      yearsExperience: candidate.job.yearsExperience,
      requiredSkills: candidate.job.requiredSkills,
      preferredSkills: candidate.job.preferredSkills,
      responsibilities: candidate.job.responsibilities,
      benefits: candidate.job.benefits
    };

    // Call OpenAI to score the candidate
    const scoringResult = await openAIService.calculateMatchScore(candidateData, jobData);

    // Update candidate with score and move to SCORED stage
    const updatedCandidate = await prisma.candidate.update({
      where: { id },
      data: {
        matchScore: scoringResult.overallScore,
        pipelineStage: CandidatePipelineStage.SCORED,
        scores: scoringResult.breakdown || undefined,
        aiInsights: {
          explanation: scoringResult.explanation,
          strengths: scoringResult.strengths || [],
          gaps: scoringResult.gaps || [],
          recommendation: scoringResult.recommendation,
          confidence: scoringResult.confidence
        }
      },
      include: {
        skills: true,
        job: {
          select: {
            id: true,
            title: true,
            currentStep: true
          }
        }
      }
    });

    // Create activity
    await prisma.activity.create({
      data: {
        type: 'status_change',
        title: 'Candidate scored',
        description: `AI evaluation completed. Match score: ${scoringResult.overallScore}/100. ${scoringResult.explanation || ''}`,
        candidateId: id,
        userId: req.user!.id,
        metadata: {
          score: scoringResult.overallScore,
          breakdown: scoringResult.breakdown,
          recommendation: scoringResult.recommendation
        }
      }
    });

    // Recalculate job step
    await recalculateJobStep(candidate.job.id, req.user!.consultancyId);

    res.json({
      candidate: updatedCandidate,
      scoring: scoringResult
    });
  } catch (error: any) {
    console.error('Score candidate error:', error);
    res.status(500).json({ 
      error: 'Failed to score candidate',
      message: error.message 
    });
  }
};


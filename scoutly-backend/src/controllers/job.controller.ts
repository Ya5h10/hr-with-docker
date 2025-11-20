import { Response } from 'express';
import {
  PrismaClient,
  SourceMethod,
  JobWorkflowStep,
  CandidatePipelineStage,
  ConfidenceLevel,
  JobStatus
} from '@prisma/client';
import { validationResult } from 'express-validator';
import { AuthRequest } from '../middleware/auth';
import { sourcingService } from '../services/sourcing.service';

const prisma = new PrismaClient();

const WORKFLOW_SEQUENCE: JobWorkflowStep[] = [
  JobWorkflowStep.SOURCE,
  JobWorkflowStep.CANDIDATES,
  JobWorkflowStep.AI_CALLS,
  JobWorkflowStep.INTERVIEWS,
  JobWorkflowStep.OFFER
];

const STEP_LABELS: Record<JobWorkflowStep, string> = {
  [JobWorkflowStep.SOURCE]: 'Source',
  [JobWorkflowStep.CANDIDATES]: 'Candidates',
  [JobWorkflowStep.AI_CALLS]: 'AI Calls',
  [JobWorkflowStep.INTERVIEWS]: 'Interviews',
  [JobWorkflowStep.OFFER]: 'Offer'
};

const SOURCE_METHOD_OPTIONS = Object.values(SourceMethod);

const getStepIndex = (step?: JobWorkflowStep | null) => {
  const index = WORKFLOW_SEQUENCE.findIndex((item) => item === step);
  return index === -1 ? 0 : index;
};

const buildStepper = (currentStep: JobWorkflowStep | null) => {
  const activeIndex = getStepIndex(currentStep);
  return WORKFLOW_SEQUENCE.map((step, index) => ({
    id: step,
    label: STEP_LABELS[step],
    number: index + 1,
    status:
      activeIndex > index ? 'completed' : activeIndex === index ? 'active' : 'upcoming'
  }));
};

// Get all jobs
export const getJobs = async (req: AuthRequest, res: Response) => {
  try {
    const {
      page = '1',
      limit = '20',
      search,
      status,
      type,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const where: any = {
      consultancyId: req.user!.consultancyId
    };

    if (search) {
      where.OR = [
        { title: { contains: search as string, mode: 'insensitive' } },
        { department: { contains: search as string, mode: 'insensitive' } }
      ];
    }

    if (status) {
      where.status = status;
    }

    if (type) {
      where.type = type;
    }

    const [jobs, total] = await Promise.all([
      prisma.job.findMany({
        where,
        skip,
        take: parseInt(limit as string),
        orderBy: { [sortBy as string]: sortOrder },
        include: {
          createdBy: {
            select: {
              id: true,
              name: true,
              email: true
            }
          },
          _count: {
            select: {
              applications: true
            }
          }
        }
      }),
      prisma.job.count({ where })
    ]);

    let pipelineSummaryByJob: Record<string, Record<string, number>> = {};
    const jobIds = jobs.map((job) => job.id);

    if (jobIds.length) {
      const groupedPipeline = await prisma.candidate.groupBy({
        by: ['jobId', 'pipelineStage'],
        where: {
          jobId: { in: jobIds }
        },
        _count: {
          _all: true
        }
      });

      pipelineSummaryByJob = groupedPipeline.reduce((acc, entry) => {
        if (!acc[entry.jobId]) {
          acc[entry.jobId] = {};
        }
        acc[entry.jobId][entry.pipelineStage] = entry._count._all;
        return acc;
      }, {} as Record<string, Record<string, number>>);
    }

    const jobsWithWorkflow = jobs.map((job) => {
      const stepIndex = getStepIndex(job.currentStep);
      const workflowProgress = Math.round(
        ((stepIndex + 1) / WORKFLOW_SEQUENCE.length) * 100
      );

      return {
        ...job,
        workflowProgress,
        pipelineSummary: pipelineSummaryByJob[job.id] || {}
      };
    });

    res.json({
      jobs: jobsWithWorkflow,
      pagination: {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        total,
        totalPages: Math.ceil(total / parseInt(limit as string))
      }
    });
  } catch (error) {
    console.error('Get jobs error:', error);
    res.status(500).json({ error: 'Failed to get jobs' });
  }
};

// Get job by ID
export const getJobById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const job = await prisma.job.findFirst({
      where: {
        id,
        consultancyId: req.user!.consultancyId
      },
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        applications: {
          include: {
            candidate: {
              select: {
                id: true,
                name: true,
                email: true,
                avatar: true,
                currentRole: true,
                matchScore: true
              }
            }
          }
        }
      }
    });

    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    res.json(job);
  } catch (error) {
    console.error('Get job error:', error);
    res.status(500).json({ error: 'Failed to get job' });
  }
};

const DAY_IN_MS = 1000 * 60 * 60 * 24;

const calculateAverageFillTime = (
  jobs: { createdAt: Date; publishedAt: Date | null; updatedAt: Date }[]
) => {
  if (!jobs.length) {
    return null;
  }

  const totalDays = jobs.reduce((acc, job) => {
    const start = job.publishedAt ?? job.createdAt;
    const end = job.updatedAt ?? job.createdAt;
    const diffInDays = Math.max(0, (end.getTime() - start.getTime()) / DAY_IN_MS);
    return acc + diffInDays;
  }, 0);

  return Math.round(totalDays / jobs.length);
};

export const getJobStats = async (req: AuthRequest, res: Response) => {
  try {
    const consultancyId = req.user!.consultancyId;
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    startOfMonth.setHours(0, 0, 0, 0);
    const startOfPrevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    startOfPrevMonth.setHours(0, 0, 0, 0);
    const startOfWeek = new Date(now);
    startOfWeek.setHours(0, 0, 0, 0);
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());

    const [
      totalJobs,
      publishedJobs,
      draftJobs,
      closedJobs,
      totalApplicants,
      applicantsThisWeek,
      jobsCreatedThisMonth,
      jobsFilledThisMonth,
      allClosedJobs,
      closedJobsThisMonth,
      closedJobsLastMonth
    ] = await Promise.all([
      prisma.job.count({
        where: { consultancyId }
      }),
      prisma.job.count({
        where: { consultancyId, status: JobStatus.PUBLISHED }
      }),
      prisma.job.count({
        where: { consultancyId, status: JobStatus.DRAFT }
      }),
      prisma.job.count({
        where: { consultancyId, status: JobStatus.CLOSED }
      }),
      prisma.application.count({
        where: {
          job: {
            consultancyId
          }
        }
      }),
      prisma.application.count({
        where: {
          job: {
            consultancyId
          },
          appliedAt: {
            gte: startOfWeek
          }
        }
      }),
      prisma.job.count({
        where: {
          consultancyId,
          createdAt: {
            gte: startOfMonth
          }
        }
      }),
      prisma.job.count({
        where: {
          consultancyId,
          status: JobStatus.CLOSED,
          updatedAt: {
            gte: startOfMonth
          }
        }
      }),
      prisma.job.findMany({
        where: {
          consultancyId,
          status: JobStatus.CLOSED
        },
        select: {
          createdAt: true,
          publishedAt: true,
          updatedAt: true
        }
      }),
      prisma.job.findMany({
        where: {
          consultancyId,
          status: JobStatus.CLOSED,
          updatedAt: {
            gte: startOfMonth
          }
        },
        select: {
          createdAt: true,
          publishedAt: true,
          updatedAt: true
        }
      }),
      prisma.job.findMany({
        where: {
          consultancyId,
          status: JobStatus.CLOSED,
          updatedAt: {
            gte: startOfPrevMonth,
            lt: startOfMonth
          }
        },
        select: {
          createdAt: true,
          publishedAt: true,
          updatedAt: true
        }
      })
    ]);

    const avgTimeToFill = calculateAverageFillTime(allClosedJobs);
    const avgTimeToFillCurrentMonth = calculateAverageFillTime(closedJobsThisMonth);
    const avgTimeToFillPreviousMonth = calculateAverageFillTime(closedJobsLastMonth);

    const avgTimeToFillChange =
      avgTimeToFillCurrentMonth !== null && avgTimeToFillPreviousMonth !== null
        ? avgTimeToFillPreviousMonth - avgTimeToFillCurrentMonth
        : null;

    res.json({
      total_jobs: totalJobs,
      published_jobs: publishedJobs,
      draft_jobs: draftJobs,
      closed_jobs: closedJobs,
      total_applicants: totalApplicants,
      applicants_this_week: applicantsThisWeek,
      avg_time_to_fill: avgTimeToFill,
      avg_time_to_fill_change: avgTimeToFillChange,
      jobs_filled_this_month: jobsFilledThisMonth,
      jobs_created_this_month: jobsCreatedThisMonth
    });
  } catch (error) {
    console.error('Get job stats error:', error);
    res.status(500).json({ error: 'Failed to load job stats' });
  }
};

export const getJobWorkflow = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const job = await prisma.job.findFirst({
      where: {
        id,
        consultancyId: req.user!.consultancyId
      },
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });

    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    const [
      rawCandidates,
      aiCalls,
      interviews,
      rawCommunications,
      campaigns,
      availabilitySlots
    ] = await Promise.all([
      prisma.candidate.findMany({
        where: {
          jobId: id,
          consultancyId: req.user!.consultancyId
        },
        select: {
          id: true,
          name: true,
          email: true,
          source: true,
          pipelineStage: true,
          matchScore: true,
          stage: true,
          updatedAt: true,
          createdAt: true,
          scrapedConfidence: true,
          scrapedConfidenceScore: true,
          recruiter: {
            select: {
              id: true,
              name: true,
              email: true
            }
          },
          skills: {
            select: {
              name: true
            }
          }
        },
        orderBy: { createdAt: 'asc' }
      }),
      prisma.aICall.findMany({
        where: { jobId: id },
        select: {
          id: true,
          status: true,
          scheduledAt: true,
          completedAt: true,
          createdAt: true,
          aiScore: true,
          duration: true,
          purpose: true,
          categoricalRatings: true,
          candidate: {
            select: {
              id: true,
              name: true,
              email: true,
              matchScore: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      }),
      prisma.interview.findMany({
        where: { jobId: id },
        select: {
          id: true,
          status: true,
          scheduledAt: true,
          duration: true,
          meetingLink: true,
          type: true,
          candidate: {
            select: {
              id: true,
              name: true,
              email: true
            }
          }
        },
        orderBy: { scheduledAt: 'asc' }
      }),
      prisma.message.findMany({
        where: { jobId: id },
        select: {
          id: true,
          type: true,
          status: true,
          direction: true,
          subject: true,
          createdAt: true,
          candidate: {
            select: {
              id: true,
              name: true,
              email: true
            }
          },
          user: {
            select: {
              id: true,
              name: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        take: 50
      }),
      prisma.campaign.findMany({
        where: { jobId: id },
        select: {
          id: true,
          name: true,
          status: true,
          type: true,
          createdAt: true,
          updatedAt: true,
          scheduledAt: true,
          _count: {
            select: {
              recipients: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        take: 5
      }),
      prisma.availabilitySlot.findMany({
        where: { jobId: id },
        include: {
          candidate: {
            select: {
              id: true,
              name: true,
              email: true
            }
          }
        },
        orderBy: { start: 'asc' }
      })
    ]);

    const candidates = rawCandidates.map((candidate) => ({
      ...candidate,
      skills: candidate.skills?.map((skill) => skill.name) ?? []
    }));

    const communications = rawCommunications.map((message) => ({
      ...message,
      campaignId: null
    }));

    const pipelineSummary = Object.values(CandidatePipelineStage).reduce(
      (acc, stage) => {
        acc[stage] = 0;
        return acc;
      },
      {} as Record<CandidatePipelineStage, number>
    );

    const confidenceSummary: Record<ConfidenceLevel, number> = {
      HIGH: 0,
      MEDIUM: 0,
      LOW: 0
    };

    candidates.forEach((candidate) => {
      pipelineSummary[candidate.pipelineStage] =
        (pipelineSummary[candidate.pipelineStage] || 0) + 1;
      if (candidate.scrapedConfidence && confidenceSummary[candidate.scrapedConfidence] !== undefined) {
        confidenceSummary[candidate.scrapedConfidence] += 1;
      }
    });

    const aiCallStats = {
      scheduled: aiCalls.filter((call) => call.status === 'SCHEDULED').length,
      completed: aiCalls.filter((call) => call.status === 'COMPLETED').length
    };

    const interviewStats = {
      upcoming: interviews.filter((interview) =>
        ['SCHEDULED', 'CONFIRMED', 'IN_PROGRESS'].includes(interview.status)
      ).length,
      completed: interviews.filter((interview) => interview.status === 'COMPLETED').length
    };

    const communicationStats = {
      total: communications.length,
      automated: communications.filter(
        (message) =>
          message.direction === 'OUTBOUND' &&
          ['SCHEDULED', 'SENDING'].includes(message.status)
      ).length,
      inbound: communications.filter((message) => message.direction === 'INBOUND').length
    };

    const campaignSummary = {
      total: campaigns.length,
      active: campaigns.filter((campaign) =>
        ['RUNNING', 'SCHEDULED'].includes(campaign.status)
      ).length,
      completed: campaigns.filter((campaign) => campaign.status === 'COMPLETED').length
    };

    const stepper = buildStepper(job.currentStep);
    const stepIndex = getStepIndex(job.currentStep);
    const workflowProgress = Math.round(
      ((stepIndex + 1) / WORKFLOW_SEQUENCE.length) * 100
    );

    let sourceStatus:
      | {
          method: SourceMethod | null;
          label: string;
          autoScrapeIntervalMinutes?: number;
          scrapedApplicants?: number;
          candidatesFound?: number;
          scoredCandidates?: number;
          readyForCampaign?: boolean;
          lastSyncAt: Date;
        }
      | null = null;

    if (job.sourceMethod === SourceMethod.LINKEDIN) {
      sourceStatus = {
        method: SourceMethod.LINKEDIN,
        label: 'LinkedIn Posting',
        autoScrapeIntervalMinutes: 60,
        scrapedApplicants:
          pipelineSummary[CandidatePipelineStage.NEW] +
          pipelineSummary[CandidatePipelineStage.SCORED] +
          pipelineSummary[CandidatePipelineStage.AI_SCHEDULED] +
          pipelineSummary[CandidatePipelineStage.AI_COMPLETED],
        lastSyncAt: job.updatedAt
      };
    } else if (job.sourceMethod === SourceMethod.SOURCING) {
      sourceStatus = {
        method: SourceMethod.SOURCING,
        label: 'AI Sourcing',
        candidatesFound:
          pipelineSummary[CandidatePipelineStage.NEW] +
          pipelineSummary[CandidatePipelineStage.SCORED],
        scoredCandidates: pipelineSummary[CandidatePipelineStage.SCORED],
        readyForCampaign: campaigns.length > 0,
        lastSyncAt: job.updatedAt
      };
    } else {
      sourceStatus = {
        method: null,
        label: 'Select a sourcing path',
        lastSyncAt: job.updatedAt
      };
    }

    res.json({
      job,
      workflow: {
        stepper,
        currentStep: job.currentStep,
        workflowProgress,
        sourceStatus,
        sourceMethod: job.sourceMethod
      },
      summary: {
        pipeline: pipelineSummary,
        aiCalls: aiCallStats,
        interviews: interviewStats,
        communications: communicationStats,
        campaigns: campaignSummary,
        confidence: confidenceSummary
      },
      candidates,
      aiCalls,
      interviews,
      communications,
      campaigns,
      availability: {
        aiCalls: availabilitySlots.filter((slot) => slot.type === 'AI_CALL'),
        interviews: availabilitySlots.filter((slot) => slot.type === 'INTERVIEW')
      }
    });
  } catch (error) {
    console.error('Get job workflow error:', error);
    res.status(500).json({ error: 'Failed to load job workflow' });
  }
};

export const getJobCalendar = async (req: AuthRequest, res: Response) => {
  try {
    const { jobId, dateFrom, dateTo, candidateId, eventType } = req.query;

    const dateFilters: any = {};
    if (dateFrom || dateTo) {
      if (dateFrom) dateFilters.gte = new Date(dateFrom as string);
      if (dateTo) dateFilters.lte = new Date(dateTo as string);
    }

    const includeCalls = !eventType || eventType === 'AI_CALL';
    const includeInterviews = !eventType || eventType === 'INTERVIEW';

    const [aiCalls, interviews] = await Promise.all([
      includeCalls
        ? prisma.aICall.findMany({
            where: {
              job: {
                consultancyId: req.user!.consultancyId
              },
              ...(jobId && { jobId: jobId as string }),
              ...(candidateId && { candidateId: candidateId as string }),
              ...(dateFrom || dateTo
                ? {
                    scheduledAt: Object.keys(dateFilters).length ? dateFilters : undefined
                  }
                : {})
            },
            select: {
              id: true,
              jobId: true,
              status: true,
              scheduledAt: true,
              completedAt: true,
              createdAt: true,
              duration: true,
              candidate: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                  matchScore: true
                }
              },
              job: {
                select: {
                  id: true,
                  title: true
                }
              }
            },
            orderBy: { scheduledAt: 'asc' }
          })
        : [],
      includeInterviews
        ? prisma.interview.findMany({
            where: {
              job: {
                consultancyId: req.user!.consultancyId
              },
              ...(jobId && { jobId: jobId as string }),
              ...(candidateId && { candidateId: candidateId as string }),
              ...(dateFrom || dateTo
                ? {
                    scheduledAt: Object.keys(dateFilters).length ? dateFilters : undefined
                  }
                : {})
            },
            select: {
              id: true,
              jobId: true,
              status: true,
              scheduledAt: true,
              duration: true,
              type: true,
              meetingLink: true,
              candidate: {
                select: {
                  id: true,
                  name: true,
                  email: true
                }
              },
              job: {
                select: {
                  id: true,
                  title: true
                }
              }
            },
            orderBy: { scheduledAt: 'asc' }
          })
        : []
    ]);

    const events = [
      ...aiCalls.map((call) => ({
        id: call.id,
        type: 'AI_CALL' as const,
        jobId: call.jobId,
        jobTitle: call.job?.title,
        candidate: call.candidate,
        scheduledAt: call.scheduledAt || call.completedAt || call.createdAt,
        durationMinutes: call.duration ?? 30,
        status: call.status,
        color: 'blue'
      })),
      ...interviews.map((interview) => ({
        id: interview.id,
        type: 'INTERVIEW' as const,
        jobId: interview.jobId,
        jobTitle: interview.job?.title,
        candidate: interview.candidate,
        scheduledAt: interview.scheduledAt,
        durationMinutes: interview.duration,
        status: interview.status,
        interviewType: interview.type,
        meetingLink: interview.meetingLink,
        color: 'purple'
      }))
    ].sort(
      (a, b) => {
        const dateA = a.scheduledAt ? new Date(a.scheduledAt).getTime() : 0;
        const dateB = b.scheduledAt ? new Date(b.scheduledAt).getTime() : 0;
        return dateA - dateB;
      }
    );

    res.json({ events });
  } catch (error) {
    console.error('Get job calendar error:', error);
    res.status(500).json({ error: 'Failed to load calendar events' });
  }
};

// Create job
export const createJob = async (req: AuthRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const jobData = req.body;

    // Map frontend field names to backend field names and provide defaults
    const job = await prisma.job.create({
      data: {
        title: jobData.title,
        description: jobData.description || '',
        department: jobData.department,
        location: jobData.location,
        workLocation: jobData.workLocation || jobData.work_location || 'REMOTE',
        type: jobData.type || jobData.job_type || 'FULL_TIME',
        experienceLevel: jobData.experienceLevel || jobData.experience_level || 'MID',
        salaryMin: jobData.salaryMin || jobData.salary_min,
        salaryMax: jobData.salaryMax || jobData.salary_max,
        currency: jobData.currency || 'USD',
        requiredSkills: jobData.requiredSkills || jobData.required_skills || [],
        preferredSkills: jobData.preferredSkills || jobData.preferred_skills || [],
        yearsExperience: jobData.yearsExperience || jobData.years_experience,
        education: jobData.education,
        responsibilities: jobData.responsibilities || [],
        benefits: jobData.benefits || [],
        tags: jobData.tags || [],
        status: jobData.status || 'DRAFT',
        positionsAvailable: jobData.positionsAvailable || jobData.positions_available || 1,
        applicationDeadline: jobData.applicationDeadline || jobData.application_deadline,
        consultancyId: req.user!.consultancyId,
        createdById: req.user!.id
      }
    });

    res.status(201).json(job);
  } catch (error) {
    console.error('Create job error:', error);
    res.status(500).json({ error: 'Failed to create job' });
  }
};

// Update job
export const updateJob = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Verify job belongs to consultancy
    const existing = await prisma.job.findFirst({
      where: {
        id,
        consultancyId: req.user!.consultancyId
      }
    });

    if (!existing) {
      return res.status(404).json({ error: 'Job not found' });
    }

    // Map frontend PLATFORM to backend LINKEDIN
    const mappedUpdateData = { ...updateData };
    if (updateData.sourceMethod === 'PLATFORM' || updateData.source_method === 'PLATFORM') {
      mappedUpdateData.sourceMethod = SourceMethod.LINKEDIN;
      delete mappedUpdateData.source_method;
    }

    const job = await prisma.job.update({
      where: { id },
      data: mappedUpdateData
    });

    // If source method is being updated to SOURCING or LINKEDIN, trigger the sourcing webhook
    // Handle frontend's PLATFORM -> backend's LINKEDIN mapping
    const sourceMethod = updateData.sourceMethod || updateData.source_method;
    const normalizedSourceMethod = sourceMethod === 'PLATFORM' ? SourceMethod.LINKEDIN : sourceMethod;
    if (normalizedSourceMethod && (normalizedSourceMethod === SourceMethod.SOURCING || normalizedSourceMethod === SourceMethod.LINKEDIN)) {
      try {
        // Build job description from job data
        const jobDescription = [
          job.title,
          job.description,
          `Department: ${job.department || 'N/A'}`,
          `Location: ${job.location}`,
          `Work Location: ${job.workLocation}`,
          `Job Type: ${job.type}`,
          `Experience Level: ${job.experienceLevel}`,
          job.requiredSkills.length > 0 ? `Required Skills: ${job.requiredSkills.join(', ')}` : '',
          job.preferredSkills.length > 0 ? `Preferred Skills: ${job.preferredSkills.join(', ')}` : '',
          job.responsibilities.length > 0 ? `Responsibilities:\n${job.responsibilities.map(r => `- ${r}`).join('\n')}` : '',
          job.benefits.length > 0 ? `Benefits: ${job.benefits.join(', ')}` : ''
        ].filter(Boolean).join('\n\n');

        // Trigger sourcing webhook asynchronously (don't wait for response)
        sourcingService.triggerSourcingWebhook(
          id,
          jobDescription,
          'full',
          req.user!.consultancyId,
          req.user!.id
        )
          .then(() => {
            console.log(`Sourcing webhook triggered successfully for job ${id}`);
          })
          .catch((error) => {
            console.error(`Failed to trigger sourcing webhook for job ${id}:`, error.message);
            // Don't fail the request if webhook fails
          });
      } catch (error: any) {
        console.error('Error triggering sourcing webhook:', error.message);
        // Don't fail the request if webhook setup fails
      }
    }

    res.json(job);
  } catch (error) {
    console.error('Update job error:', error);
    res.status(500).json({ error: 'Failed to update job' });
  }
};

// Fetch and store candidates from Google Sheets
export const fetchCandidatesFromSheet = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    // Verify job belongs to consultancy
    const job = await prisma.job.findFirst({
      where: {
        id,
        consultancyId: req.user!.consultancyId
      }
    });

    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    if (!job.spreadsheetId) {
      return res.status(400).json({ error: 'No spreadsheet ID found for this job' });
    }

    // Fetch and store candidates
    const result = await sourcingService.fetchAndStoreCandidates(
      id,
      req.user!.consultancyId,
      req.user!.id
    );

    res.json({
      success: true,
      ...result
    });
  } catch (error: any) {
    console.error('Fetch candidates from sheet error:', error);
    res.status(500).json({ error: error.message || 'Failed to fetch candidates from sheet' });
  }
};

export const updateJobSourceMethod = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { sourceMethod } = req.body;

    if (!sourceMethod) {
      return res.status(400).json({ error: 'sourceMethod is required' });
    }

    const normalized =
      typeof sourceMethod === 'string'
        ? sourceMethod.toUpperCase()
        : sourceMethod;

    if (
      !SOURCE_METHOD_OPTIONS.includes(normalized as SourceMethod)
    ) {
      return res.status(400).json({ error: 'Invalid sourceMethod value' });
    }

    const existing = await prisma.job.findFirst({
      where: {
        id,
        consultancyId: req.user!.consultancyId
      }
    });

    if (!existing) {
      return res.status(404).json({ error: 'Job not found' });
    }

    const job = await prisma.job.update({
      where: { id },
      data: {
        sourceMethod: normalized as SourceMethod,
        currentStep: JobWorkflowStep.SOURCE
      }
    });

    // If source method is set to SOURCING or LINKEDIN, trigger the sourcing webhook
    // LINKEDIN = platform campaign, SOURCING = AI sourcing, both need candidate sourcing
    if (normalized === SourceMethod.SOURCING || normalized === SourceMethod.LINKEDIN) {
      try {
        // Build job description from job data
        const jobDescription = [
          job.title,
          job.description,
          `Department: ${job.department || 'N/A'}`,
          `Location: ${job.location}`,
          `Work Location: ${job.workLocation}`,
          `Job Type: ${job.type}`,
          `Experience Level: ${job.experienceLevel}`,
          job.requiredSkills.length > 0 ? `Required Skills: ${job.requiredSkills.join(', ')}` : '',
          job.preferredSkills.length > 0 ? `Preferred Skills: ${job.preferredSkills.join(', ')}` : '',
          job.responsibilities.length > 0 ? `Responsibilities:\n${job.responsibilities.map(r => `- ${r}`).join('\n')}` : '',
          job.benefits.length > 0 ? `Benefits: ${job.benefits.join(', ')}` : ''
        ].filter(Boolean).join('\n\n');

        // Trigger sourcing webhook asynchronously (don't wait for response)
        sourcingService.triggerSourcingWebhook(
          id,
          jobDescription,
          'full',
          req.user!.consultancyId,
          req.user!.id
        )
          .then(() => {
            console.log(`Sourcing webhook triggered successfully for job ${id}`);
          })
          .catch((error) => {
            console.error(`Failed to trigger sourcing webhook for job ${id}:`, error.message);
            // Don't fail the request if webhook fails
          });
      } catch (error: any) {
        console.error('Error triggering sourcing webhook:', error.message);
        // Don't fail the request if webhook setup fails
      }
    }

    res.json(job);
  } catch (error) {
    console.error('Update job source method error:', error);
    res.status(500).json({ error: 'Failed to update source method' });
  }
};

// Delete job
export const deleteJob = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    // Verify job belongs to consultancy
    const existing = await prisma.job.findFirst({
      where: {
        id,
        consultancyId: req.user!.consultancyId
      }
    });

    if (!existing) {
      return res.status(404).json({ error: 'Job not found' });
    }

    await prisma.job.delete({ where: { id } });

    res.json({ message: 'Job deleted successfully' });
  } catch (error) {
    console.error('Delete job error:', error);
    res.status(500).json({ error: 'Failed to delete job' });
  }
};

// Publish job
export const publishJob = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const job = await prisma.job.update({
      where: { id },
      data: {
        status: 'PUBLISHED',
        publishedAt: new Date()
      }
    });

    res.json(job);
  } catch (error) {
    console.error('Publish job error:', error);
    res.status(500).json({ error: 'Failed to publish job' });
  }
};

// Unpublish job
export const unpublishJob = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const job = await prisma.job.update({
      where: { id },
      data: {
        status: 'PAUSED'
      }
    });

    res.json(job);
  } catch (error) {
    console.error('Unpublish job error:', error);
    res.status(500).json({ error: 'Failed to unpublish job' });
  }
};


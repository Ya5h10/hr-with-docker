import { Response } from 'express';
import { PrismaClient, CallStatus } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';
import { vapiService } from '../services/vapi.service';
import { openAIService } from '../services/openai.service';
import { io } from '../server';
import { emitToConsultancy } from '../socket';

const prisma = new PrismaClient();

/**
 * Map OpenAI analysis to categorical ratings
 * Keys must match frontend expectations: COMMUNICATION, ALIGNMENT, ENGAGEMENT
 */
const mapToCategoricalRatings = (analysis: any) => {
  const ratings: Record<string, string> = {};

  // Communication rating based on communicationQuality.overall
  const commScore = analysis.communicationQuality?.overall || 0;
  if (commScore >= 85) {
    ratings.COMMUNICATION = 'EXCELLENT';
  } else if (commScore >= 70) {
    ratings.COMMUNICATION = 'STRONG';
  } else if (commScore >= 55) {
    ratings.COMMUNICATION = 'AVERAGE';
  } else {
    ratings.COMMUNICATION = 'IMPROVEMENT';
  }

  // Alignment rating (maps from technical assessment) - matches frontend ALIGNMENT key
  const techScores = analysis.technicalAssessment || [];
  const avgTechScore = techScores.length > 0
    ? techScores.reduce((sum: number, item: any) => sum + (item.score || 0), 0) / techScores.length
    : 0;
  const techScore = (avgTechScore / 10) * 100; // Convert 1-10 to 0-100

  if (techScore >= 85) {
    ratings.ALIGNMENT = 'EXCELLENT';
  } else if (techScore >= 70) {
    ratings.ALIGNMENT = 'STRONG';
  } else if (techScore >= 55) {
    ratings.ALIGNMENT = 'AVERAGE';
  } else {
    ratings.ALIGNMENT = 'IMPROVEMENT';
  }

  // Engagement rating (maps from interests/enthusiasm) - matches frontend ENGAGEMENT key
  const interestsCount = (analysis.interests || []).length;
  const concernsCount = (analysis.concerns || []).length;
  const engagementScore = Math.max(0, Math.min(100, (interestsCount * 20) - (concernsCount * 10)));

  if (engagementScore >= 80) {
    ratings.ENGAGEMENT = 'EXCELLENT';
  } else if (engagementScore >= 60) {
    ratings.ENGAGEMENT = 'STRONG';
  } else if (engagementScore >= 40) {
    ratings.ENGAGEMENT = 'AVERAGE';
  } else {
    ratings.ENGAGEMENT = 'IMPROVEMENT';
  }

  return ratings;
};

/**
 * Calculate overall AI score from analysis
 */
const calculateAIScore = (analysis: any): number => {
  const commScore = analysis.communicationQuality?.overall || 0;
  
  const techScores = analysis.technicalAssessment || [];
  const avgTechScore = techScores.length > 0
    ? techScores.reduce((sum: number, item: any) => sum + (item.score || 0), 0) / techScores.length
    : 0;
  const techScore = (avgTechScore / 10) * 100;

  const interestsCount = (analysis.interests || []).length;
  const concernsCount = (analysis.concerns || []).length;
  const enthusiasmScore = Math.max(0, Math.min(100, (interestsCount * 20) - (concernsCount * 10)));

  // Weighted average: 40% communication, 35% technical, 25% enthusiasm
  const overallScore = Math.round(
    (commScore * 0.4) + (techScore * 0.35) + (enthusiasmScore * 0.25)
  );

  return Math.max(0, Math.min(100, overallScore));
};

/**
 * Valid status transitions for AI calls
 */
const validStatusTransitions: Record<CallStatus, CallStatus[]> = {
  SCHEDULED: ['IN_PROGRESS', 'CANCELLED'],
  IN_PROGRESS: ['COMPLETED', 'FAILED', 'NO_ANSWER'],
  COMPLETED: [], // Terminal state
  FAILED: ['SCHEDULED'], // Can retry
  NO_ANSWER: ['SCHEDULED'], // Can retry
  CANCELLED: [], // Terminal state
};

/**
 * Validate phone number format (E.164)
 */
const validatePhoneNumber = (phone: string): boolean => {
  // E.164 format: + followed by 1-15 digits
  const phoneRegex = /^\+?[1-9]\d{1,14}$/;
  return phoneRegex.test(phone.replace(/[\s\-()]/g, '')); // Remove formatting
};

/**
 * Initiate an AI call
 */
export const initiateCall = async (req: AuthRequest, res: Response) => {
  try {
    const { id: callId } = req.params;
    const { consultancyId, id: userId } = req.user!;

    // Fetch the AI call with all related data
    const aiCall = await prisma.aICall.findFirst({
      where: {
        id: callId,
        job: { consultancyId },
      },
      include: {
        candidate: {
          select: {
            id: true,
            name: true,
            phone: true,
            currentRole: true,
            location: true,
            experience: true,
          },
        },
        job: {
          select: {
            id: true,
            title: true,
            description: true,
            location: true,
            workLocation: true,
            type: true,
            salaryMin: true,
            salaryMax: true,
            currency: true,
            requiredSkills: true,
            preferredSkills: true,
            responsibilities: true,
            benefits: true,
            experienceLevel: true,
            consultancy: {
              select: {
                id: true,
                name: true,
                domain: true,
              },
            },
          },
        },
      },
    });

    if (!aiCall) {
      return res.status(404).json({ error: 'AI call not found' });
    }

    // Check if call already in progress
    if (aiCall.status === 'IN_PROGRESS') {
      return res.status(400).json({ 
        error: 'Call is already in progress',
        currentStatus: aiCall.status,
        vapiCallId: aiCall.vapiCallId,
      });
    }

    // Check if call already completed
    if (aiCall.status === 'COMPLETED') {
      return res.status(400).json({ 
        error: 'Call has already been completed',
        completedAt: aiCall.completedAt,
      });
    }

    // Validate status transition
    if (!validStatusTransitions[aiCall.status]?.includes('IN_PROGRESS')) {
      return res.status(400).json({ 
        error: `Cannot initiate call from ${aiCall.status} status. Valid transitions: ${validStatusTransitions[aiCall.status]?.join(', ') || 'none'}`,
        currentStatus: aiCall.status,
      });
    }

    if (!aiCall.candidate.phone) {
      return res.status(400).json({ error: 'Candidate phone number is required' });
    }

    // Validate phone number format
    if (!validatePhoneNumber(aiCall.candidate.phone)) {
      return res.status(400).json({ 
        error: 'Invalid phone number format. Please use E.164 format (e.g., +1234567890)',
        provided: aiCall.candidate.phone,
      });
    }

    // Get assistant ID from environment (single assistant for all calls)
    const assistantId = process.env.VAPI_ASSISTANT_ID;

    if (!assistantId) {
      return res.status(400).json({ 
        error: 'Vapi assistant not configured. Please set VAPI_ASSISTANT_ID in environment variables.' 
      });
    }

    // Build variable values for assistant
    const variableValues = vapiService.buildAssistantVariables({
      candidate: {
        name: aiCall.candidate.name,
        currentRole: aiCall.candidate.currentRole,
        location: aiCall.candidate.location,
        experience: aiCall.candidate.experience,
      },
      job: {
        title: aiCall.job.title,
        description: aiCall.job.description,
        location: aiCall.job.location,
        workLocation: aiCall.job.workLocation,
        type: aiCall.job.type,
        salaryMin: aiCall.job.salaryMin,
        salaryMax: aiCall.job.salaryMax,
        currency: aiCall.job.currency,
        requiredSkills: aiCall.job.requiredSkills,
        preferredSkills: aiCall.job.preferredSkills,
        responsibilities: aiCall.job.responsibilities,
        benefits: aiCall.job.benefits,
        experienceLevel: aiCall.job.experienceLevel,
      },
      company: {
        name: aiCall.job.consultancy.name,
        domain: aiCall.job.consultancy.domain,
      },
    });

    // Initiate the call via Vapi
    let vapiResponse;
    try {
      vapiResponse = await vapiService.makeCall({
        phoneNumber: aiCall.candidate.phone,
        assistantId,
        name: aiCall.candidate.name,
        metadata: {
          callId: aiCall.id,
          jobId: aiCall.jobId,
          candidateId: aiCall.candidateId,
          consultancyId,
        },
        assistantOverrides: {
          variableValues,
        },
      });
    } catch (vapiError: any) {
      console.error('Vapi API error:', {
        callId,
        candidateId: aiCall.candidateId,
        error: vapiError.message,
        response: vapiError.response?.data,
      });
      
      // Update status to FAILED if Vapi call fails
      await prisma.aICall.update({
        where: { id: callId },
        data: {
          status: 'FAILED',
        },
      });

      return res.status(500).json({ 
        error: 'Failed to initiate call with Vapi',
        details: process.env.NODE_ENV === 'development' ? vapiError.message : 'Call initiation failed. Please try again.',
      });
    }

    // Update AI call record with transaction safety
    const updatedCall = await prisma.$transaction(async (tx) => {
      // Double-check status hasn't changed (prevent race condition)
      const currentCall = await tx.aICall.findUnique({
        where: { id: callId },
        select: { status: true },
      });

      if (currentCall?.status !== aiCall.status) {
        throw new Error(`Call status changed from ${aiCall.status} to ${currentCall?.status}`);
      }

      return await tx.aICall.update({
        where: { id: callId },
        data: {
          status: 'IN_PROGRESS',
          startedAt: new Date(),
          vapiCallId: vapiResponse.callId, // Store Vapi call ID
        },
      });
    });

    // Emit socket event
    if (consultancyId) {
      emitToConsultancy(io as any, consultancyId, 'ai-call:started', {
        callId: updatedCall.id,
        vapiCallId: vapiResponse.callId,
        candidateId: aiCall.candidateId,
        candidateName: aiCall.candidate.name,
      });
    }

    res.json({
      ...updatedCall,
      vapiCallId: vapiResponse.callId,
      status: vapiResponse.status,
    });
  } catch (error: any) {
    console.error('Initiate call error:', {
      callId: req.params.id,
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined,
    });
    
    res.status(500).json({ 
      error: 'Failed to initiate call',
      details: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred. Please try again.',
    });
  }
};

/**
 * Handle Vapi webhook for call completion
 */
export const handleVapiWebhook = async (req: any, res: Response) => {
  try {
    const webhookData = req.body;

    // Verify webhook secret if configured
    // Note: Vapi may send signature in headers, check Vapi docs for exact format
    const webhookSecret = process.env.VAPI_WEBHOOK_SECRET;
    const signature = req.headers['x-vapi-signature'] || req.headers['vapi-signature'] || webhookData.secret;
    
    if (webhookSecret && signature !== webhookSecret) {
      console.warn('Invalid webhook signature', {
        provided: signature ? 'present' : 'missing',
        expected: webhookSecret ? 'configured' : 'not configured',
      });
      return res.status(401).json({ error: 'Invalid webhook signature' });
    }

    // Extract call metadata
    const metadata = webhookData.metadata || {};
    const callId = metadata.callId;
    const vapiCallId = webhookData.id || webhookData.callId;

    if (!callId) {
      console.warn('Vapi webhook received without callId in metadata', {
        webhookData: Object.keys(webhookData),
      });
      return res.status(400).json({ error: 'Missing callId in metadata' });
    }

    // Find the AI call record with idempotency check
    const aiCall = await prisma.aICall.findUnique({
      where: { id: callId },
      include: {
        job: {
          select: {
            consultancyId: true,
          },
        },
      },
    });

    if (!aiCall) {
      console.warn(`AI call not found: ${callId}`);
      return res.status(404).json({ error: 'AI call not found' });
    }

    // Idempotency check: If already completed, ignore duplicate webhook
    if (aiCall.status === 'COMPLETED' && aiCall.completedAt) {
      console.log(`Webhook for call ${callId} already processed at ${aiCall.completedAt}`);
      return res.json({ 
        success: true, 
        message: 'Already processed',
        callId,
        status: aiCall.status,
      });
    }

    // Verify vapiCallId matches if stored (prevent webhook spoofing)
    if (aiCall.vapiCallId && aiCall.vapiCallId !== vapiCallId) {
      console.warn(`Vapi call ID mismatch for call ${callId}`, {
        stored: aiCall.vapiCallId,
        received: vapiCallId,
      });
      return res.status(400).json({ error: 'Vapi call ID mismatch' });
    }

    // Determine call status
    let callStatus: CallStatus = 'COMPLETED';
    if (webhookData.status === 'ended' || webhookData.status === 'completed') {
      callStatus = 'COMPLETED';
    } else if (webhookData.status === 'no-answer' || webhookData.status === 'no_answer') {
      callStatus = 'NO_ANSWER';
    } else if (webhookData.status === 'failed' || webhookData.status === 'busy') {
      callStatus = 'FAILED';
    }

    // Get full call details from Vapi if completed
    let transcript = null;
    let recordingUrl = null;
    let duration = webhookData.duration || null;

    if (callStatus === 'COMPLETED' && vapiCallId) {
      try {
        const callDetails = await vapiService.getCall(vapiCallId);
        transcript = callDetails.transcript;
        recordingUrl = callDetails.recording;
        duration = callDetails.duration || duration;
      } catch (error: any) {
        console.error('Failed to fetch call details from Vapi:', {
          callId,
          vapiCallId,
          error: error.message,
        });
        // Continue with webhook data even if Vapi API fails
      }
    }

    // Update call record with basic info using transaction
    const updatedCall = await prisma.$transaction(async (tx) => {
      // Double-check status hasn't changed (prevent race condition)
      const currentCall = await tx.aICall.findUnique({
        where: { id: callId },
        select: { status: true, completedAt: true },
      });

      // If already completed by another webhook, skip
      if (currentCall?.status === 'COMPLETED' && currentCall.completedAt) {
        return currentCall;
      }

      return await tx.aICall.update({
        where: { id: callId },
        data: {
          status: callStatus,
          completedAt: new Date(),
          duration: duration ? Math.round(duration) : null,
          vapiCallId: vapiCallId || undefined, // Ensure it's stored
          recordingUrl: recordingUrl || undefined, // Store recording URL
          transcript: transcript ? { raw: transcript } : undefined,
        },
      });
    });

    // If call completed successfully, analyze transcript
    if (callStatus === 'COMPLETED' && transcript) {
      try {
        // Convert transcript to string if it's an array
        let transcriptText = Array.isArray(transcript)
          ? transcript.map((t: any) => `${t.speaker || t.role || 'Unknown'}: ${t.text || t.content || ''}`).join('\n')
          : typeof transcript === 'string'
          ? transcript
          : JSON.stringify(transcript);

        // Check minimum length for meaningful analysis
        if (!transcriptText || transcriptText.trim().length < 50) {
          console.warn(`Call ${callId} has insufficient transcript for analysis`, {
            length: transcriptText?.length || 0,
          });
          // Skip analysis but still update status
          return res.json({ success: true, callId, status: callStatus, message: 'Call completed but transcript too short for analysis' });
        }

        // Truncate transcript if too long (OpenAI token limits)
        const MAX_TRANSCRIPT_LENGTH = 50000; // characters
        const originalLength = transcriptText.length;
        if (transcriptText.length > MAX_TRANSCRIPT_LENGTH) {
          transcriptText = transcriptText.substring(0, MAX_TRANSCRIPT_LENGTH) + '... [truncated]';
          console.warn(`Transcript truncated for call ${callId}`, {
            originalLength,
            truncatedLength: transcriptText.length,
          });
        }

        // Analyze transcript using OpenAI
        const analysis = await openAIService.analyzeCallTranscript(transcriptText);

        // Map analysis to rating system
        const categoricalRatings = mapToCategoricalRatings(analysis);
        const aiScore = calculateAIScore(analysis);

        // Calculate individual scores
        const communicationScore = Math.round(analysis.communicationQuality?.overall || 0);
        
        const techScores = analysis.technicalAssessment || [];
        const avgTechScore = techScores.length > 0
          ? techScores.reduce((sum: number, item: any) => sum + (item.score || 0), 0) / techScores.length
          : 0;
        const technicalScore = Math.round((avgTechScore / 10) * 100);

        const interestsCount = (analysis.interests || []).length;
        const concernsCount = (analysis.concerns || []).length;
        const enthusiasmScore = Math.max(0, Math.min(100, Math.round((interestsCount * 20) - (concernsCount * 10))));

        // Update call with analysis results using transaction
        await prisma.$transaction(async (tx) => {
          await tx.aICall.update({
            where: { id: callId },
            data: {
              aiScore,
              sentiment: analysis.sentiment || null,
              keyPoints: analysis.keyPoints || [],
              communicationScore,
              technicalScore,
              enthusiasmScore,
              categoricalRatings,
              transcript: {
                raw: transcript,
                analysis,
              },
            },
          });
        });

        // Emit socket event with analysis
        if (aiCall.job.consultancyId) {
          emitToConsultancy(io as any, aiCall.job.consultancyId, 'ai-call:completed', {
            callId,
            candidateId: aiCall.candidateId,
            aiScore,
            sentiment: analysis.sentiment,
            categoricalRatings,
          });
        }

        console.log(`✅ Call ${callId} analyzed successfully`, {
          aiScore,
          sentiment: analysis.sentiment,
          communicationScore,
          technicalScore,
          enthusiasmScore,
        });
      } catch (analysisError: any) {
        console.error(`Failed to analyze call ${callId}:`, {
          error: analysisError.message,
          stack: process.env.NODE_ENV === 'development' ? analysisError.stack : undefined,
        });
        // Don't fail the webhook if analysis fails - call is still marked as completed
        // Analysis can be retried later if needed
      }
    }

    res.json({ success: true, callId, status: callStatus });
  } catch (error: any) {
    console.error('Vapi webhook error:', {
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined,
      body: process.env.NODE_ENV === 'development' ? req.body : undefined,
    });
    
    res.status(500).json({ 
      error: 'Failed to process webhook',
      details: process.env.NODE_ENV === 'development' ? error.message : 'Webhook processing failed',
    });
  }
};

/**
 * Get AI call by ID
 */
export const getAICall = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { consultancyId } = req.user!;

    const aiCall = await prisma.aICall.findFirst({
      where: {
        id,
        job: { consultancyId },
      },
      include: {
        candidate: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
        job: {
          select: {
            id: true,
            title: true,
          },
        },
        createdBy: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    if (!aiCall) {
      return res.status(404).json({ error: 'AI call not found' });
    }

    res.json(aiCall);
  } catch (error: any) {
    console.error('Get AI call error:', error);
    res.status(500).json({ error: 'Failed to fetch AI call' });
  }
};

/**
 * List AI calls with filters
 */
export const listAICalls = async (req: AuthRequest, res: Response) => {
  try {
    const { 
      jobId, 
      candidateId, 
      status, 
      page = '1', 
      limit = '20' 
    } = req.query;
    const { consultancyId } = req.user!;

    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const where: any = {
      job: { consultancyId },
    };

    if (jobId) where.jobId = jobId;
    if (candidateId) where.candidateId = candidateId;
    if (status) where.status = status;

    const [calls, total] = await Promise.all([
      prisma.aICall.findMany({
        where,
        include: {
          candidate: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          job: {
            select: {
              id: true,
              title: true,
            },
          },
        },
        skip,
        take: parseInt(limit as string),
        orderBy: { createdAt: 'desc' },
      }),
      prisma.aICall.count({ where }),
    ]);

    res.json({
      calls,
      total,
      page: parseInt(page as string),
      totalPages: Math.ceil(total / parseInt(limit as string)),
    });
  } catch (error: any) {
    console.error('List AI calls error:', error);
    res.status(500).json({ error: 'Failed to fetch AI calls' });
  }
};


import OpenAI from 'openai';

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export class OpenAIService {
  private model = process.env.OPENAI_MODEL || 'gpt-4-turbo-preview';
  private embeddingModel = process.env.OPENAI_EMBEDDING_MODEL || 'text-embedding-3-small';

  /**
   * Analyze candidate profile using GPT-4
   */
  async analyzeCandidateProfile(candidateData: any) {
    try {
      const prompt = `You are an expert HR AI assistant. Analyze the following candidate profile and provide detailed insights.

Candidate Information:
- Name: ${candidateData.name}
- Current Role: ${candidateData.currentRole || 'Not specified'}
- Experience: ${candidateData.experienceYears || 0} years
- Skills: ${candidateData.skills?.map((s: any) => s.name).join(', ') || 'None listed'}
- Education: ${candidateData.education?.map((e: any) => `${e.degree} in ${e.field}`).join(', ') || 'Not specified'}
- Location: ${candidateData.location || 'Not specified'}

Provide a comprehensive analysis in the following JSON format:
{
  "scores": {
    "overall": <0-100>,
    "technical": <0-100>,
    "cultural": <0-100>,
    "experience": <0-100>,
    "communication": <0-100>,
    "confidence": <0-100>
  },
  "insights": [
    {
      "type": "strength|concern|recommendation|prediction",
      "category": "category name",
      "title": "insight title",
      "description": "detailed description",
      "confidence": <0-1>,
      "severity": "low|medium|high"
    }
  ],
  "recommendations": ["action 1", "action 2", ...],
  "redFlags": [
    {"flag": "red flag description", "description": "details", "severity": "low|medium|high"}
  ],
  "predictions": {
    "successProbability": <0-100>,
    "retentionRisk": "low|medium|high",
    "interviewPerformance": "low|medium|high",
    "onboardingTime": "time estimate"
  },
  "matchBreakdown": {
    "skills": <0-100>,
    "experience": <0-100>,
    "location": <0-100>,
    "salary": <0-100>,
    "cultural": <0-100>
  }
}

Be thorough, objective, and provide actionable insights.`;

      const response = await openai.chat.completions.create({
        model: this.model,
        messages: [
          { role: 'system', content: 'You are an expert HR AI assistant specializing in candidate evaluation.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.7,
        response_format: { type: 'json_object' },
      });

      const analysis = JSON.parse(response.choices[0].message.content || '{}');
      return analysis;
    } catch (error) {
      console.error('OpenAI analysis error:', error);
      throw new Error('Failed to analyze candidate profile');
    }
  }

  /**
   * Parse resume text using GPT-4
   */
  async parseResumeText(text: string) {
    try {
      const prompt = `Extract structured information from this resume text and return it in JSON format.

Resume Text:
${text}

Extract and return the following information in JSON format:
{
  "name": "full name",
  "email": "email address",
  "phone": "phone number",
  "location": "city, country",
  "summary": "professional summary",
  "skills": [
    {"name": "skill name", "level": <1-10>, "category": "Frontend|Backend|DevOps|etc", "yearsExperience": <number>}
  ],
  "experience": [
    {
      "company": "company name",
      "title": "job title",
      "startDate": "YYYY-MM",
      "endDate": "YYYY-MM or null",
      "isCurrent": true|false,
      "description": "job description",
      "achievements": ["achievement 1", "achievement 2"]
    }
  ],
  "education": [
    {
      "institution": "school name",
      "degree": "degree type",
      "field": "field of study",
      "startDate": "YYYY",
      "endDate": "YYYY",
      "grade": "GPA or grade"
    }
  ],
  "certifications": [
    {"name": "cert name", "issuer": "issuing org", "issueDate": "YYYY-MM", "expiryDate": "YYYY-MM"}
  ],
  "languages": [
    {"name": "language", "proficiency": "Native|Fluent|Intermediate|Basic"}
  ],
  "confidence": <0-1>
}

Be as accurate as possible. If information is not found, use null or empty arrays.`;

      const response = await openai.chat.completions.create({
        model: this.model,
        messages: [
          { role: 'system', content: 'You are an expert resume parser. Extract all relevant information accurately.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.3,
        response_format: { type: 'json_object' },
      });

      const parsed = JSON.parse(response.choices[0].message.content || '{}');
      return parsed;
    } catch (error) {
      console.error('Resume parsing error:', error);
      throw new Error('Failed to parse resume');
    }
  }

  /**
   * Perform semantic search using embeddings
   */
  async semanticSearch(query: string, candidateTexts: Array<{ id: string; text: string }>) {
    try {
      // Generate embedding for query
      const queryEmbedding = await this.generateEmbedding(query);

      // Generate embeddings for all candidates (in production, these would be pre-computed and stored)
      const candidateEmbeddings = await Promise.all(
        candidateTexts.map(async (candidate) => ({
          id: candidate.id,
          embedding: await this.generateEmbedding(candidate.text),
        }))
      );

      // Calculate cosine similarity
      const results = candidateEmbeddings.map((candidate) => ({
        candidateId: candidate.id,
        matchScore: this.cosineSimilarity(queryEmbedding, candidate.embedding) * 100,
      }));

      // Sort by match score
      results.sort((a, b) => b.matchScore - a.matchScore);

      return results;
    } catch (error) {
      console.error('Semantic search error:', error);
      throw new Error('Failed to perform semantic search');
    }
  }

  /**
   * Generate embedding for text
   */
  async generateEmbedding(text: string): Promise<number[]> {
    try {
      const response = await openai.embeddings.create({
        model: this.embeddingModel,
        input: text,
      });

      return response.data[0].embedding;
    } catch (error) {
      console.error('Embedding generation error:', error);
      throw new Error('Failed to generate embedding');
    }
  }

  /**
   * Analyze call transcript
   */
  async analyzeCallTranscript(transcript: string) {
    try {
      const prompt = `Analyze this call transcript between a recruiter and candidate. Provide comprehensive insights.

Transcript:
${transcript}

Analyze and return in JSON format:
{
  "sentiment": "positive|neutral|negative|mixed",
  "sentimentScore": <0-1>,
  "topics": ["topic1", "topic2", ...],
  "keyPoints": ["point 1", "point 2", ...],
  "technicalAssessment": [
    {"skill": "skill name", "score": <1-10>}
  ],
  "communicationQuality": {
    "clarity": <1-10>,
    "confidence": <1-10>,
    "articulation": <1-10>,
    "overall": <1-100>
  },
  "interests": ["interest 1", "interest 2", ...],
  "concerns": ["concern 1", "concern 2", ...],
  "quotes": ["notable quote 1", "notable quote 2", ...],
  "redFlags": [
    {"flag": "red flag", "severity": "low|medium|high"}
  ],
  "recommendation": "strong_hire|hire|maybe|pass",
  "suggestedNextSteps": ["step 1", "step 2", ...],
  "confidenceScore": <0-1>
}`;

      const response = await openai.chat.completions.create({
        model: this.model,
        messages: [
          { role: 'system', content: 'You are an expert at analyzing recruitment conversations.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.5,
        response_format: { type: 'json_object' },
      });

      const analysis = JSON.parse(response.choices[0].message.content || '{}');
      return analysis;
    } catch (error) {
      console.error('Call analysis error:', error);
      throw new Error('Failed to analyze call transcript');
    }
  }

  /**
   * Generate call script
   */
  async generateCallScript(options: {
    purpose: string;
    jobTitle: string;
    companyName: string;
    keyPoints: string[];
    tone?: string;
  }) {
    try {
      const { purpose, jobTitle, companyName, keyPoints, tone = 'professional' } = options;

      const prompt = `Generate a call script for a recruiter.

Purpose: ${purpose}
Job Title: ${jobTitle}
Company: ${companyName}
Key Points to Cover: ${keyPoints.join(', ')}
Tone: ${tone}

Create a natural, conversational script that:
1. Has a warm, engaging opening
2. Clearly explains the opportunity
3. Covers all key points
4. Asks qualifying questions
5. Has a clear call-to-action
6. Handles common objections

Return in JSON format:
{
  "script": "full script text with clear sections",
  "estimatedDuration": <minutes>,
  "suggestions": ["tip 1", "tip 2", ...]
}`;

      const response = await openai.chat.completions.create({
        model: this.model,
        messages: [
          { role: 'system', content: 'You are an expert recruitment script writer.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.8,
        response_format: { type: 'json_object' },
      });

      return JSON.parse(response.choices[0].message.content || '{}');
    } catch (error) {
      console.error('Script generation error:', error);
      throw new Error('Failed to generate call script');
    }
  }

  /**
   * Generate interview questions
   */
  async generateInterviewQuestions(options: {
    candidateData: any;
    jobData: any;
    interviewType: string;
    numQuestions?: number;
  }) {
    try {
      const { candidateData, jobData, interviewType, numQuestions = 10 } = options;

      const prompt = `Generate ${numQuestions} personalized interview questions.

Candidate Background:
- Name: ${candidateData.name}
- Experience: ${candidateData.experienceYears} years
- Skills: ${candidateData.skills?.map((s: any) => s.name).join(', ')}

Job Information:
- Title: ${jobData.title}
- Required Skills: ${jobData.requiredSkills?.join(', ')}
- Level: ${jobData.level}

Interview Type: ${interviewType}

Generate questions that are:
1. Specific to the candidate's background
2. Relevant to the job requirements
3. Varied in difficulty
4. Behavioral and technical (as appropriate)
5. Include follow-up questions

Return in JSON format:
{
  "questions": [
    {
      "question": "main question",
      "category": "Technical|Behavioral|Problem Solving|etc",
      "difficulty": "easy|medium|hard",
      "followUps": ["follow-up 1", "follow-up 2"]
    }
  ]
}`;

      const response = await openai.chat.completions.create({
        model: this.model,
        messages: [
          { role: 'system', content: 'You are an expert at creating interview questions.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.7,
        response_format: { type: 'json_object' },
      });

      return JSON.parse(response.choices[0].message.content || '{}');
    } catch (error) {
      console.error('Question generation error:', error);
      throw new Error('Failed to generate interview questions');
    }
  }

  /**
   * Generate email content
   */
  async generateEmail(options: {
    purpose: string;
    candidateName: string;
    jobTitle?: string;
    companyName: string;
    tone?: string;
    keyPoints?: string[];
  }) {
    try {
      const { purpose, candidateName, jobTitle, companyName, tone = 'professional', keyPoints = [] } = options;

      const prompt = `Generate a recruitment email.

Purpose: ${purpose}
Candidate Name: ${candidateName}
Job Title: ${jobTitle || 'N/A'}
Company: ${companyName}
Tone: ${tone}
Key Points: ${keyPoints.join(', ')}

Create a compelling email that:
1. Has a clear, engaging subject line
2. Is personalized
3. Is concise but informative
4. Has a clear call-to-action
5. Is professional yet warm

Return in JSON format:
{
  "subject": "email subject",
  "body": "email body with proper formatting",
  "suggestions": ["tip 1", "tip 2", ...]
}`;

      const response = await openai.chat.completions.create({
        model: this.model,
        messages: [
          { role: 'system', content: 'You are an expert at writing recruitment emails.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.8,
        response_format: { type: 'json_object' },
      });

      return JSON.parse(response.choices[0].message.content || '{}');
    } catch (error) {
      console.error('Email generation error:', error);
      throw new Error('Failed to generate email');
    }
  }

  /**
   * Extract skills from text using NLP
   */
  async extractSkills(text: string) {
    try {
      const prompt = `Extract all technical and professional skills from this text.

Text:
${text}

Return skills in JSON format:
{
  "skills": [
    {"name": "skill name", "category": "Frontend|Backend|DevOps|Soft Skills|etc", "confidence": <0-1>}
  ]
}

Include programming languages, frameworks, tools, methodologies, and soft skills.`;

      const response = await openai.chat.completions.create({
        model: this.model,
        messages: [
          { role: 'system', content: 'You are an expert at identifying skills from text.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.3,
        response_format: { type: 'json_object' },
      });

      return JSON.parse(response.choices[0].message.content || '{}');
    } catch (error) {
      console.error('Skill extraction error:', error);
      throw new Error('Failed to extract skills');
    }
  }

  /**
   * Predict salary range
   */
  async predictSalary(candidateData: any, marketData?: any) {
    try {
      const prompt = `Predict salary expectations for this candidate based on their profile and market data.

Candidate:
- Experience: ${candidateData.experienceYears} years
- Skills: ${candidateData.skills?.map((s: any) => s.name).join(', ')}
- Location: ${candidateData.location}
- Current Role: ${candidateData.currentRole}
- Education: ${candidateData.education?.map((e: any) => e.degree).join(', ')}

Provide a realistic salary range prediction in JSON format:
{
  "estimatedRange": {"min": <number>, "max": <number>},
  "currency": "USD",
  "confidence": <0-1>,
  "factors": ["factor 1", "factor 2", ...]
}`;

      const response = await openai.chat.completions.create({
        model: this.model,
        messages: [
          { role: 'system', content: 'You are an expert at salary benchmarking and compensation analysis.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.5,
        response_format: { type: 'json_object' },
      });

      return JSON.parse(response.choices[0].message.content || '{}');
    } catch (error) {
      console.error('Salary prediction error:', error);
      throw new Error('Failed to predict salary');
    }
  }

  /**
   * Calculate match score between candidate and job (comprehensive evaluation)
   */
  async calculateMatchScore(candidateData: any, jobData: any) {
    try {
      // Build comprehensive candidate profile
      const candidateSkills = candidateData.skills?.map((s: any) => 
        typeof s === 'string' ? s : s.name
      ).join(', ') || 'None listed';
      
      const candidateExperience = candidateData.experience || candidateData.experienceYears || 0;
      const candidateEducation = candidateData.educations?.map((e: any) => 
        `${e.degree || ''} ${e.field || ''}`.trim()
      ).filter(Boolean).join(', ') || candidateData.education_requirement || 'Not specified';
      
      const candidateRoles = candidateData.experiences?.map((e: any) => 
        `${e.title} at ${e.company}`
      ).join('; ') || candidateData.currentRole || 'Not specified';
      
      const candidateLocation = candidateData.location || 'Not specified';
      const candidateCompany = candidateData.currentCompany || candidateData.experiences?.[0]?.company || 'Not specified';

      // Build comprehensive job requirements
      const jobRequiredSkills = jobData.requiredSkills?.join(', ') || 'Not specified';
      const jobPreferredSkills = jobData.preferredSkills?.join(', ') || 'None';
      const jobExperienceRequired = jobData.yearsExperience || jobData.required_experience_years || 0;
      const jobDescription = jobData.description || '';
      const jobResponsibilities = jobData.responsibilities?.join('\n- ') || 'Not specified';
      const jobLocation = jobData.location || 'Not specified';
      const jobWorkLocation = jobData.workLocation || jobData.work_location || 'Not specified';
      const jobExperienceLevel = jobData.experienceLevel || jobData.experience_level || 'Not specified';

      const prompt = `You are an expert HR AI assistant specializing in candidate evaluation and job matching. Evaluate this candidate against the job requirements and provide a comprehensive match score.

CANDIDATE PROFILE:
- Name: ${candidateData.name || 'Not provided'}
- Current Role: ${candidateRoles}
- Current Company: ${candidateCompany}
- Location: ${candidateLocation}
- Years of Experience: ${candidateExperience} years
- Skills: ${candidateSkills}
- Education: ${candidateEducation}
- LinkedIn: ${candidateData.linkedin || 'Not provided'}
- Resume/Summary: ${candidateData.resume || candidateData.summary || 'Not provided'}

JOB REQUIREMENTS:
- Job Title: ${jobData.title}
- Department: ${jobData.department || 'Not specified'}
- Location: ${jobLocation}
- Work Location Type: ${jobWorkLocation}
- Experience Level Required: ${jobExperienceLevel}
- Years of Experience Required: ${jobExperienceRequired} years
- Required Skills: ${jobRequiredSkills}
- Preferred Skills: ${jobPreferredSkills}
- Job Description: ${jobDescription}
- Key Responsibilities:
${jobResponsibilities}

EVALUATION CRITERIA:
1. Skills Match (40% weight): How well do the candidate's skills align with required and preferred skills?
2. Experience Match (25% weight): Does the candidate have sufficient and relevant experience?
3. Role Alignment (15% weight): How well does their current/previous role match the job requirements?
4. Education & Qualifications (10% weight): Does their education meet the requirements?
5. Location & Work Setup (5% weight): Is the location/work arrangement compatible?
6. Overall Fit (5% weight): General fit based on career progression and background

Provide a detailed evaluation in JSON format:
{
  "overallScore": <0-100 integer>,
  "breakdown": {
    "skills": <0-100 integer>,
    "experience": <0-100 integer>,
    "roleAlignment": <0-100 integer>,
    "education": <0-100 integer>,
    "location": <0-100 integer>,
    "overallFit": <0-100 integer>
  },
  "explanation": "A detailed 2-3 sentence explanation of why this score was given",
  "strengths": ["strength 1", "strength 2", "strength 3"],
  "gaps": ["gap 1", "gap 2"],
  "recommendation": "STRONG_MATCH|GOOD_MATCH|MODERATE_MATCH|WEAK_MATCH|NOT_RECOMMENDED",
  "confidence": <0-1 decimal>
}

Be thorough, objective, and provide actionable insights. The overallScore should be a weighted average of the breakdown scores.`;

      const response = await openai.chat.completions.create({
        model: this.model,
        messages: [
          { 
            role: 'system', 
            content: 'You are an expert HR AI assistant specializing in candidate evaluation and job matching. You provide objective, data-driven assessments with clear reasoning.' 
          },
          { role: 'user', content: prompt }
        ],
        temperature: 0.3, // Lower temperature for more consistent scoring
        response_format: { type: 'json_object' },
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      
      // Ensure overallScore is an integer between 0-100
      if (result.overallScore !== undefined) {
        result.overallScore = Math.round(Math.max(0, Math.min(100, result.overallScore)));
      }
      
      // Ensure breakdown scores are integers
      if (result.breakdown) {
        Object.keys(result.breakdown).forEach(key => {
          result.breakdown[key] = Math.round(Math.max(0, Math.min(100, result.breakdown[key])));
        });
      }

      return result;
    } catch (error: any) {
      console.error('Match score calculation error:', error.response?.data || error.message);
      throw new Error(`Failed to calculate match score: ${error.message}`);
    }
  }

  /**
   * Helper: Calculate cosine similarity between two vectors
   */
  private cosineSimilarity(vec1: number[], vec2: number[]): number {
    const dotProduct = vec1.reduce((sum, val, i) => sum + val * vec2[i], 0);
    const mag1 = Math.sqrt(vec1.reduce((sum, val) => sum + val * val, 0));
    const mag2 = Math.sqrt(vec2.reduce((sum, val) => sum + val * val, 0));
    return dotProduct / (mag1 * mag2);
  }
}

export const openAIService = new OpenAIService();
export default openAIService;


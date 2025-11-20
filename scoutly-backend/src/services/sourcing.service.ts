import axios from 'axios';
import { PrismaClient, CandidatePipelineStage } from '@prisma/client';
import { openAIService } from './openai.service';
import { recalculateJobStep } from '../controllers/candidate.controller';

const prisma = new PrismaClient();
const SOURCING_WEBHOOK_URL = 'https://n8n.thescriptly.com/webhook-test/fd1f6c65-7e98-4661-a8b5-642aa6bff00b';

// Store active polling jobs
const activePollingJobs = new Map<string, NodeJS.Timeout>();

/**
 * Candidate Sourcing Service
 * Integration with LinkedIn, GitHub, and other platforms
 */
export class SourcingService {
  /**
   * Extract Google Sheets ID from URL
   */
  extractSheetId(url: string): string | null {
    try {
      // Handle different Google Sheets URL formats
      const patterns = [
        /\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/,
        /\/d\/([a-zA-Z0-9-_]+)/,
        /id=([a-zA-Z0-9-_]+)/
      ];

      for (const pattern of patterns) {
        const match = url.match(pattern);
        if (match && match[1]) {
          return match[1];
        }
      }
      return null;
    } catch (error) {
      console.error('Error extracting sheet ID:', error);
      return null;
    }
  }

  /**
   * Convert Google Sheets URL to CSV export URL
   */
  private getCsvExportUrl(sheetsUrl: string): string | null {
    const sheetId = this.extractSheetId(sheetsUrl);
    if (!sheetId) {
      return null;
    }
    // Export as CSV (gid=0 is the first sheet)
    return `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&gid=0`;
  }

  /**
   * Parse CSV data from Google Sheets (handles multi-line fields)
   */
  private parseCsvData(csvText: string): any[] {
    // First, properly split CSV into rows handling multi-line quoted fields
    const rows: string[] = [];
    let currentRow = '';
    let inQuotes = false;
    
    for (let i = 0; i < csvText.length; i++) {
      const char = csvText[i];
      const nextChar = csvText[i + 1];
      
      if (char === '"') {
        if (inQuotes && nextChar === '"') {
          // Escaped quote
          currentRow += '"';
          i++;
        } else {
          // Toggle quote state
          inQuotes = !inQuotes;
          currentRow += char;
        }
      } else if (char === '\n' && !inQuotes) {
        // End of row (only if not inside quotes)
        if (currentRow.trim()) {
          rows.push(currentRow);
        }
        currentRow = '';
      } else {
        currentRow += char;
      }
    }
    
    // Add last row if exists
    if (currentRow.trim()) {
      rows.push(currentRow);
    }

    if (rows.length < 2) {
      return [];
    }

    // Parse header row
    const headers = this.parseCsvLine(rows[0]).map(h => h.trim().replace(/^"|"$/g, ''));
    const candidates: any[] = [];

    // Parse data rows
    for (let i = 1; i < rows.length; i++) {
      const values = this.parseCsvLine(rows[i]);
      if (values.length === 0 || values.every(v => !v || v.trim() === '')) {
        continue; // Skip empty rows
      }

      const candidate: any = {};
      headers.forEach((header, index) => {
        const value = values[index]?.trim().replace(/^"|"$/g, '') || '';
        // Normalize header names
        const normalizedHeader = header.toLowerCase()
          .replace(/\s+/g, '_')
          .replace(/[^a-z0-9_]/g, '');
        candidate[normalizedHeader] = value;
      });

      // Check if we have at least a candidate name
      if (candidate.candidate || candidate.name || candidate.email || candidate.full_name) {
        candidates.push(candidate);
      }
    }

    return candidates;
  }

  /**
   * Parse CSV line handling quoted values
   */
  private parseCsvLine(line: string): string[] {
    const values: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      const nextChar = line[i + 1];

      if (char === '"') {
        if (inQuotes && nextChar === '"') {
          current += '"';
          i++; // Skip next quote
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        values.push(current);
        current = '';
      } else {
        current += char;
      }
    }
    values.push(current); // Add last value

    return values;
  }

  /**
   * Fetch and parse Google Sheets data
   */
  async fetchCandidatesFromSheet(sheetsUrl: string): Promise<any[]> {
    try {
      const csvUrl = this.getCsvExportUrl(sheetsUrl);
      if (!csvUrl) {
        throw new Error('Invalid Google Sheets URL');
      }

      const response = await axios.get(csvUrl, {
        timeout: 10000,
        headers: {
          'User-Agent': 'Mozilla/5.0'
        }
      });

      const candidates = this.parseCsvData(response.data);
      return candidates;
    } catch (error: any) {
      console.error('Error fetching candidates from sheet:', error.message);
      throw new Error(`Failed to fetch candidates from sheet: ${error.message}`);
    }
  }

  /**
   * Create candidates from parsed data
   */
  async createCandidatesFromSheetData(
    jobId: string,
    consultancyId: string,
    recruiterId: string,
    candidatesData: any[]
  ): Promise<{ created: number; skipped: number }> {
    let created = 0;
    let skipped = 0;

    for (const data of candidatesData) {
      try {
        // Map CSV columns to candidate fields
        // Handle normalized headers from parseCsvData (lowercase, underscores, no special chars)
        const name = data.candidate || data.name || data.full_name || data.candidate_name || '';
        const email = data.email || data.email_address || '';
        const phone = data.phone || data.phone_number || '';
        const linkedin = data.linkedin_profile || data.linkedin || data.linkedin_url || '';
        const location = data.location || data.city || '';
        const currentRole = data.current_role || data.position || data.title || '';
        const currentCompany = data.company || data.current_company || '';
        
        // Parse experience - could be "5 years" or just "5"
        let experience: number | undefined;
        if (data.experience) {
          const expStr = String(data.experience).toLowerCase();
          const yearsMatch = expStr.match(/(\d+)/);
          experience = yearsMatch ? parseInt(yearsMatch[1]) : undefined;
        }
        
        // Parse scores
        const technicalFitScore = data.technical_fit_score || data.technicalfitscore;
        const culturalFitScore = data.cultural_fit_score || data.culturalfitscore || data.cultural_fir_score; // Handle typo
        const averageTotalFit = data.average_total_fit || data.averagetotalfit;
        
        // Use average total fit as matchScore, or calculate from individual scores
        let matchScore: number | undefined;
        if (averageTotalFit) {
          const score = parseFloat(String(averageTotalFit));
          matchScore = isNaN(score) ? undefined : Math.round(score);
        } else if (technicalFitScore && culturalFitScore) {
          const tech = parseFloat(String(technicalFitScore));
          const cult = parseFloat(String(culturalFitScore));
          if (!isNaN(tech) && !isNaN(cult)) {
            matchScore = Math.round((tech + cult) / 2);
          }
        }
        
        const source = data.source || 'SOURCED';
        
        // Store additional data in scores and aiInsights
        const scores: any = {};
        if (technicalFitScore) {
          const tech = parseFloat(String(technicalFitScore));
          if (!isNaN(tech)) scores.technical = Math.round(tech);
        }
        if (culturalFitScore) {
          const cult = parseFloat(String(culturalFitScore));
          if (!isNaN(cult)) scores.cultural = Math.round(cult);
        }
        
        const aiInsights: any = {};
        if (data.self_description || data.selfdescription) {
          aiInsights.description = data.self_description || data.selfdescription;
        }
        if (data.fit_evaluation || data.fitevaluation) {
          aiInsights.fitEvaluation = data.fit_evaluation || data.fitevaluation;
        }

        // Skip if no candidate name
        if (!name) {
          skipped++;
          continue;
        }
        
        // Generate fallback email if not provided
        const candidateEmail = email || `${name.toLowerCase().replace(/\s+/g, '.')}@sourced.com`;

        // Check if candidate already exists (by email or name + linkedin)
        const existing = await prisma.candidate.findFirst({
          where: {
            OR: [
              { email: candidateEmail, jobId, consultancyId },
              ...(linkedin ? [{ linkedin, jobId, consultancyId }] : []),
              ...(name ? [{ name, jobId, consultancyId }] : [])
            ]
          }
        });

        if (existing) {
          skipped++;
          continue;
        }

        // Parse technical skills
        const technicalSkills = data.technical_skills || data.technicalskills || '';
        const skillsArray = technicalSkills 
          ? technicalSkills.split(',').map((s: string) => s.trim()).filter((s: string) => s.length > 0)
          : [];

        // Create candidate
        const candidate = await prisma.candidate.create({
          data: {
            name,
            email: candidateEmail,
            phone: phone || undefined,
            linkedin: linkedin || undefined,
            location: location || undefined,
            currentRole: currentRole || undefined,
            currentCompany: currentCompany || undefined,
            experience: experience || undefined,
            matchScore: matchScore || undefined,
            source: source || 'SOURCED',
            pipelineStage: 'NEW',
            scores: Object.keys(scores).length > 0 ? scores : undefined,
            aiInsights: Object.keys(aiInsights).length > 0 ? aiInsights : undefined,
            consultancyId,
            recruiterId,
            jobId,
            ...(skillsArray.length > 0 && {
              skills: {
                create: skillsArray.map((skillName: string) => ({
                  name: skillName,
                  level: 50, // Default level
                  category: 'TECHNICAL'
                }))
              }
            })
          },
          include: {
            skills: true,
            experiences: true,
            educations: true,
            job: true
          }
        });

        // Automatically score the candidate using OpenAI if no score was provided
        if (!matchScore && candidate.job) {
          try {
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
              educations: candidate.educations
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

            // Score candidate using OpenAI
            const scoringResult = await openAIService.calculateMatchScore(candidateData, jobData);

            // Update candidate with score and move to SCORED stage
            await prisma.candidate.update({
              where: { id: candidate.id },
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
              }
            });

            // Create activity
            await prisma.activity.create({
              data: {
                type: 'status_change',
                title: 'Candidate auto-scored',
                description: `AI evaluation completed. Match score: ${scoringResult.overallScore}/100. ${scoringResult.explanation || ''}`,
                candidateId: candidate.id,
                userId: recruiterId,
                metadata: {
                  score: scoringResult.overallScore,
                  breakdown: scoringResult.breakdown,
                  recommendation: scoringResult.recommendation
                }
              }
            });

            // Recalculate job step
            await recalculateJobStep(jobId, consultancyId);

            console.log(`Auto-scored candidate ${candidate.id} with score ${scoringResult.overallScore}`);
          } catch (scoringError: any) {
            console.error(`Failed to auto-score candidate ${candidate.id}:`, scoringError.message);
            // Don't fail candidate creation if scoring fails
          }
        }

        created++;
      } catch (error: any) {
        console.error('Error creating candidate from sheet data:', error.message);
        skipped++;
      }
    }

    return { created, skipped };
  }

  /**
   * Poll Google Sheets for new candidates
   */
  async pollSheetForCandidates(
    jobId: string,
    sheetsUrl: string,
    consultancyId: string,
    recruiterId: string,
    maxAttempts: number = 60, // Poll for up to 30 minutes (30 sec intervals)
    intervalMs: number = 30000 // 30 seconds
  ) {
    let attempts = 0;
    let lastCandidateCount = 0;

    const poll = async () => {
      attempts++;

      try {
        console.log(`[POLLING] Job ${jobId} - Attempt ${attempts}/${maxAttempts}`);
        const candidates = await this.fetchCandidatesFromSheet(sheetsUrl);
        console.log(`[POLLING] Job ${jobId} - Found ${candidates.length} candidates in sheet`);

        // Process all candidates (check for duplicates in createCandidatesFromSheetData)
        if (candidates.length > 0) {
          const result = await this.createCandidatesFromSheetData(
            jobId,
            consultancyId,
            recruiterId,
            candidates
          );

          console.log(`[POLLING] Job ${jobId} - Created ${result.created} candidates, skipped ${result.skipped}`);
          lastCandidateCount = candidates.length;

          // Recalculate job step
          const { recalculateJobStep } = await import('../controllers/candidate.controller');
          await recalculateJobStep(jobId, consultancyId);
        }

        // Stop polling if we've reached max attempts
        if (attempts >= maxAttempts) {
          console.log(`Stopped polling sheet for job ${jobId} after ${maxAttempts} attempts`);
          this.stopPolling(jobId);
          return;
        }

        // Continue polling
        const timeout = setTimeout(poll, intervalMs);
        activePollingJobs.set(jobId, timeout);
      } catch (error: any) {
        console.error(`Error polling sheet for job ${jobId}:`, error.message);
        // Continue polling even on error
        if (attempts < maxAttempts) {
          const timeout = setTimeout(poll, intervalMs);
          activePollingJobs.set(jobId, timeout);
        } else {
          this.stopPolling(jobId);
        }
      }
    };

    // Start polling
    poll();
  }

  /**
   * Stop polling for a job
   */
  stopPolling(jobId: string) {
    const timeout = activePollingJobs.get(jobId);
    if (timeout) {
      clearTimeout(timeout);
      activePollingJobs.delete(jobId);
      console.log(`Stopped polling for job ${jobId}`);
    }
  }

  /**
   * Resume polling for a job that already has a spreadsheet ID
   */
  async resumePollingForJob(
    jobId: string,
    consultancyId: string,
    recruiterId: string
  ) {
    try {
      const job = await prisma.job.findUnique({
        where: { id: jobId },
        select: { spreadsheetId: true }
      });

      if (!job?.spreadsheetId) {
        console.log(`No spreadsheet ID found for job ${jobId}, cannot resume polling`);
        return false;
      }

      const sheetsUrl = `https://docs.google.com/spreadsheets/d/${job.spreadsheetId}/edit`;
      console.log(`Resuming polling for job ${jobId} with spreadsheet ID: ${job.spreadsheetId}`);
      
      this.pollSheetForCandidates(jobId, sheetsUrl, consultancyId, recruiterId);
      return true;
    } catch (error: any) {
      console.error(`Error resuming polling for job ${jobId}:`, error.message);
      return false;
    }
  }

  /**
   * Manually fetch and store candidates from Google Sheets for a job
   */
  async fetchAndStoreCandidates(
    jobId: string,
    consultancyId: string,
    recruiterId: string
  ) {
    try {
      const job = await prisma.job.findUnique({
        where: { id: jobId },
        select: { spreadsheetId: true }
      });

      if (!job?.spreadsheetId) {
        throw new Error(`No spreadsheet ID found for job ${jobId}`);
      }

      const sheetsUrl = `https://docs.google.com/spreadsheets/d/${job.spreadsheetId}/edit`;
      console.log(`[FETCH] Fetching candidates from sheet for job ${jobId}: ${sheetsUrl}`);
      const candidates = await this.fetchCandidatesFromSheet(sheetsUrl);
      console.log(`[FETCH] Found ${candidates.length} candidates in sheet`);

      if (candidates.length === 0) {
        console.log(`[FETCH] No candidates found in sheet for job ${jobId}`);
        return { created: 0, skipped: 0, message: 'No candidates found in sheet' };
      }

      const result = await this.createCandidatesFromSheetData(
        jobId,
        consultancyId,
        recruiterId,
        candidates
      );

      // Recalculate job step
      const { recalculateJobStep } = await import('../controllers/candidate.controller');
      await recalculateJobStep(jobId, consultancyId);

      return result;
    } catch (error: any) {
      console.error(`Error fetching and storing candidates for job ${jobId}:`, error.message);
      throw error;
    }
  }

  /**
   * Trigger candidate sourcing via webhook and start polling
   */
  async triggerSourcingWebhook(
    jobId: string,
    jobDescription: string,
    jobDescriptionType: string = 'full',
    consultancyId: string,
    recruiterId: string
  ) {
    try {
      const response = await axios.post(SOURCING_WEBHOOK_URL, {
        jobDescription,
        jobDescriptionType
      }, {
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 30000 // 30 second timeout
      });

      // Extract spreadsheet ID from response
      const spreadsheetId = response.data?.spreadsheetId || response.data?.spreadsheet_id;
      const sheetsUrl = response.data?.spreadsheetUrl || response.data?.sheetsUrl || response.data?.sheetUrl || response.data?.url || response.data?.googleSheetsUrl;
      
      if (spreadsheetId) {
        console.log(`Received spreadsheet ID for job ${jobId}: ${spreadsheetId}`);
        
        // Save spreadsheet ID to job in database
        try {
          await prisma.job.update({
            where: { id: jobId },
            data: { spreadsheetId }
          });
          console.log(`Saved spreadsheet ID to job ${jobId}`);
        } catch (error: any) {
          console.error(`Failed to save spreadsheet ID to job ${jobId}:`, error.message);
        }
        
        // Use spreadsheet ID to construct URL if not provided
        const finalSheetsUrl = sheetsUrl || `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`;
        
        // Start polling the sheet
        this.pollSheetForCandidates(jobId, finalSheetsUrl, consultancyId, recruiterId);
        
        return { ...response.data, spreadsheetId, sheetsUrl: finalSheetsUrl };
      } else if (sheetsUrl) {
        console.log(`Received Google Sheets URL for job ${jobId}: ${sheetsUrl}`);
        
        // Extract spreadsheet ID from URL
        const extractedId = this.extractSheetId(sheetsUrl);
        if (extractedId) {
          try {
            await prisma.job.update({
              where: { id: jobId },
              data: { spreadsheetId: extractedId }
            });
            console.log(`Extracted and saved spreadsheet ID to job ${jobId}: ${extractedId}`);
          } catch (error: any) {
            console.error(`Failed to save extracted spreadsheet ID to job ${jobId}:`, error.message);
          }
        }
        
        // Start polling the sheet
        this.pollSheetForCandidates(jobId, sheetsUrl, consultancyId, recruiterId);
        
        return { ...response.data, sheetsUrl };
      } else {
        console.warn(`No spreadsheet ID or Google Sheets URL in webhook response for job ${jobId}`);
        return response.data;
      }
    } catch (error: any) {
      console.error('Sourcing webhook error:', error.response?.data || error.message);
      throw new Error(`Failed to trigger sourcing webhook: ${error.message}`);
    }
  }
  /**
   * Source candidates from GitHub
   */
  async sourceFromGitHub(options: {
    skills: string[];
    location?: string;
    maxResults?: number;
  }) {
    try {
      const githubToken = process.env.GITHUB_ACCESS_TOKEN;
      
      if (!githubToken) {
        throw new Error('GitHub access token not configured');
      }

      const { skills, location, maxResults = 30 } = options;
      
      // Build search query
      const skillsQuery = skills.map(s => `language:${s}`).join(' OR ');
      const locationQuery = location ? `location:"${location}"` : '';
      const query = `${skillsQuery} ${locationQuery} type:user`.trim();

      // Search users on GitHub
      const response = await axios.get('https://api.github.com/search/users', {
        params: {
          q: query,
          per_page: maxResults,
          sort: 'repositories',
        },
        headers: {
          Authorization: `Bearer ${githubToken}`,
          Accept: 'application/vnd.github.v3+json',
        },
      });

      // Fetch detailed user profiles
      const candidates = await Promise.all(
        response.data.items.map(async (user: any) => {
          try {
            const userDetails = await axios.get(user.url, {
              headers: {
                Authorization: `Bearer ${githubToken}`,
                Accept: 'application/vnd.github.v3+json',
              },
            });

            return {
              platform: 'github',
              name: userDetails.data.name || user.login,
              username: user.login,
              email: userDetails.data.email,
              location: userDetails.data.location,
              bio: userDetails.data.bio,
              profileUrl: user.html_url,
              avatar: user.avatar_url,
              followers: userDetails.data.followers,
              publicRepos: userDetails.data.public_repos,
              company: userDetails.data.company,
              blog: userDetails.data.blog,
              twitter: userDetails.data.twitter_username,
            };
          } catch (error) {
            console.error(`Failed to fetch details for ${user.login}`);
            return null;
          }
        })
      );

      return candidates.filter(c => c !== null);
    } catch (error: any) {
      console.error('GitHub sourcing error:', error.response?.data || error.message);
      throw new Error('Failed to source candidates from GitHub');
    }
  }

  /**
   * Source candidates from LinkedIn (requires LinkedIn API access)
   */
  async sourceFromLinkedIn(options: {
    keywords: string[];
    location?: string;
    maxResults?: number;
  }) {
    try {
      const linkedInToken = process.env.LINKEDIN_ACCESS_TOKEN;
      
      if (!linkedInToken) {
        throw new Error('LinkedIn access token not configured');
      }

      // Note: This requires LinkedIn Talent Solutions API access
      // which requires a partnership agreement with LinkedIn
      // For demo purposes, this is a placeholder

      const { keywords, location, maxResults = 25 } = options;

      // LinkedIn API call would go here
      // Actual implementation requires proper OAuth and API access

      return [];
    } catch (error: any) {
      console.error('LinkedIn sourcing error:', error);
      throw new Error('Failed to source candidates from LinkedIn');
    }
  }

  /**
   * Source candidates from Stack Overflow
   */
  async sourceFromStackOverflow(options: {
    tags: string[];
    reputation?: number;
    maxResults?: number;
  }) {
    try {
      const apiKey = process.env.STACKOVERFLOW_API_KEY;
      const { tags, reputation = 1000, maxResults = 30 } = options;

      const response = await axios.get('https://api.stackexchange.com/2.3/users', {
        params: {
          order: 'desc',
          sort: 'reputation',
          min: reputation,
          tagged: tags.join(';'),
          site: 'stackoverflow',
          pagesize: maxResults,
          key: apiKey,
        },
      });

      const candidates = response.data.items.map((user: any) => ({
        platform: 'stackoverflow',
        name: user.display_name,
        reputation: user.reputation,
        profileUrl: user.link,
        avatar: user.profile_image,
        location: user.location,
        badges: {
          gold: user.badge_counts.gold,
          silver: user.badge_counts.silver,
          bronze: user.badge_counts.bronze,
        },
        accountCreated: new Date(user.creation_date * 1000),
      }));

      return candidates;
    } catch (error: any) {
      console.error('Stack Overflow sourcing error:', error.response?.data || error.message);
      throw new Error('Failed to source candidates from Stack Overflow');
    }
  }

  /**
   * Multi-platform sourcing
   */
  async sourceFromMultiplePlatforms(options: {
    platforms: ('github' | 'linkedin' | 'stackoverflow')[];
    keywords: string[];
    location?: string;
    maxResultsPerPlatform?: number;
  }) {
    const { platforms, keywords, location, maxResultsPerPlatform = 25 } = options;
    const results: any = {
      github: [],
      linkedin: [],
      stackoverflow: [],
      total: 0,
    };

    // Source from each platform in parallel
    const promises = platforms.map(async (platform) => {
      try {
        if (platform === 'github') {
          results.github = await this.sourceFromGitHub({
            skills: keywords,
            location,
            maxResults: maxResultsPerPlatform,
          });
        } else if (platform === 'linkedin') {
          results.linkedin = await this.sourceFromLinkedIn({
            keywords,
            location,
            maxResults: maxResultsPerPlatform,
          });
        } else if (platform === 'stackoverflow') {
          results.stackoverflow = await this.sourceFromStackOverflow({
            tags: keywords,
            maxResults: maxResultsPerPlatform,
          });
        }
      } catch (error: any) {
        console.error(`Failed to source from ${platform}:`, error.message);
      }
    });

    await Promise.all(promises);

    results.total =
      results.github.length +
      results.linkedin.length +
      results.stackoverflow.length;

    return results;
  }

  /**
   * Parse and normalize candidate data from different platforms
   */
  normalizeCandidateData(candidate: any, platform: string) {
    const normalized: any = {
      source: platform,
      sourceUrl: candidate.profileUrl,
      avatar: candidate.avatar,
    };

    if (platform === 'github') {
      normalized.name = candidate.name;
      normalized.email = candidate.email;
      normalized.location = candidate.location;
      normalized.bio = candidate.bio;
      normalized.skills = []; // Would need to analyze repos
      normalized.company = candidate.company;
      normalized.socialLinks = {
        github: candidate.profileUrl,
        twitter: candidate.twitter ? `https://twitter.com/${candidate.twitter}` : null,
        website: candidate.blog,
      };
    } else if (platform === 'stackoverflow') {
      normalized.name = candidate.name;
      normalized.location = candidate.location;
      normalized.reputation = candidate.reputation;
      normalized.socialLinks = {
        stackoverflow: candidate.profileUrl,
      };
    }

    return normalized;
  }
}

export const sourcingService = new SourcingService();
export default sourcingService;


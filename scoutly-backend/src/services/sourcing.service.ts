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
  private extractSheetId(url: string): string | null {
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
   * Parse CSV data from Google Sheets
   */
  private parseCsvData(csvText: string): any[] {
    const lines = csvText.split('\n').filter(line => line.trim());
    if (lines.length < 2) {
      return [];
    }

    // Parse header row
    const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
    const candidates: any[] = [];

    // Parse data rows
    for (let i = 1; i < lines.length; i++) {
      const values = this.parseCsvLine(lines[i]);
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

      if (candidate.name || candidate.email || candidate.full_name) {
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
        const name = data.name || data.full_name || data.candidate_name || '';
        const email = data.email || data.email_address || '';
        const phone = data.phone || data.phone_number || '';
        const linkedin = data.linkedin || data.linkedin_url || '';
        const location = data.location || data.city || '';
        const currentRole = data.current_role || data.position || data.title || '';
        const currentCompany = data.company || data.current_company || '';
        const experience = data.experience ? parseInt(data.experience) : undefined;
        const matchScore = data.match_score || data.score ? parseInt(data.match_score || data.score) : undefined;
        const source = data.source || 'SOURCED';

        // Skip if no name or email
        if (!name && !email) {
          skipped++;
          continue;
        }

        // Check if candidate already exists
        const existing = await prisma.candidate.findFirst({
          where: {
            email: email || undefined,
            jobId,
            consultancyId
          }
        });

        if (existing) {
          skipped++;
          continue;
        }

        // Create candidate
        const candidate = await prisma.candidate.create({
          data: {
            name,
            email: email || `${name.toLowerCase().replace(/\s+/g, '.')}@sourced.com`, // Fallback email
            phone: phone || undefined,
            linkedin: linkedin || undefined,
            location: location || undefined,
            currentRole: currentRole || undefined,
            currentCompany: currentCompany || undefined,
            experience: experience || undefined,
            matchScore: matchScore || undefined,
            source: source || 'SOURCED',
            pipelineStage: 'NEW',
            consultancyId,
            recruiterId,
            jobId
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
        console.log(`Polling sheet for job ${jobId} (attempt ${attempts}/${maxAttempts})`);
        const candidates = await this.fetchCandidatesFromSheet(sheetsUrl);

        // Only process if we have new candidates
        if (candidates.length > lastCandidateCount) {
          const newCandidates = candidates.slice(lastCandidateCount);
          const result = await this.createCandidatesFromSheetData(
            jobId,
            consultancyId,
            recruiterId,
            newCandidates
          );

          console.log(`Created ${result.created} candidates, skipped ${result.skipped} for job ${jobId}`);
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

      // Extract Google Sheets URL from response
      const sheetsUrl = response.data?.sheetsUrl || response.data?.sheetUrl || response.data?.url || response.data?.googleSheetsUrl;
      
      if (sheetsUrl) {
        console.log(`Received Google Sheets URL for job ${jobId}: ${sheetsUrl}`);
        
        // Start polling the sheet
        this.pollSheetForCandidates(jobId, sheetsUrl, consultancyId, recruiterId);
        
        return { ...response.data, sheetsUrl };
      } else {
        console.warn(`No Google Sheets URL in webhook response for job ${jobId}`);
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


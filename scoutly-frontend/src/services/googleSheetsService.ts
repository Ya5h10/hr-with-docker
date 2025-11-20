import axios from 'axios';

export interface CandidateSheetData {
  candidate: string;
  linkedinProfile: string;
  selfDescription: string;
  technicalSkills: string;
  experience: string;
  fitEvaluation: string;
  technicalFitScore: number | string;
  culturalFitScore: number | string;
  averageTotalFit: number | string;
}

/**
 * Extract Google Sheets ID from URL or ID string
 */
export function extractSheetId(sheetsUrlOrId: string): string | null {
  try {
    // If it's already just an ID (no URL), return it
    if (!sheetsUrlOrId.includes('/') && !sheetsUrlOrId.includes('http')) {
      return sheetsUrlOrId;
    }

    // Handle different Google Sheets URL formats
    const patterns = [
      /\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/,
      /\/d\/([a-zA-Z0-9-_]+)/,
      /id=([a-zA-Z0-9-_]+)/,
    ];

    for (const pattern of patterns) {
      const match = sheetsUrlOrId.match(pattern);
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
 * Convert Google Sheets ID to CSV export URL
 */
export function getCsvExportUrl(sheetId: string): string {
  return `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&gid=0`;
}

/**
 * Parse CSV line handling quoted values
 */
function parseCsvLine(line: string): string[] {
  const values: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const nextChar = line[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        // Escaped quote
        current += '"';
        i++; // Skip next quote
      } else {
        // Toggle quote state
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      // End of value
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
 * Parse CSV data from Google Sheets
 */
function parseCsvData(csvText: string): CandidateSheetData[] {
  const lines = csvText.split('\n').filter((line) => line.trim());
  if (lines.length < 2) {
    return [];
  }

  // Parse header row
  const headers = parseCsvLine(lines[0]).map((h) =>
    h.trim().replace(/^"|"$/g, '').toLowerCase()
  );

  // Map column names to our interface (handle variations)
  const columnMap: Record<string, keyof CandidateSheetData> = {
    candidate: 'candidate',
    'linkedin profile': 'linkedinProfile',
    'linkedinprofile': 'linkedinProfile',
    'self description': 'selfDescription',
    'selfdescription': 'selfDescription',
    'technical skills': 'technicalSkills',
    'technicalskills': 'technicalSkills',
    experience: 'experience',
    'fit evaluation': 'fitEvaluation',
    'fitevaluation': 'fitEvaluation',
    'technical fit score': 'technicalFitScore',
    'technicalfitscore': 'technicalFitScore',
    'cultural fit score': 'culturalFitScore',
    'culturalfitscore': 'culturalFitScore',
    'cultural fir score': 'culturalFitScore', // Handle typo
    'average total fit': 'averageTotalFit',
    'averagetotalfit': 'averageTotalFit',
  };

  // Find column indices
  const columnIndices: Partial<Record<keyof CandidateSheetData, number>> = {};
  headers.forEach((header, index) => {
    const normalizedHeader = header.trim().toLowerCase();
    const mappedKey = columnMap[normalizedHeader];
    if (mappedKey) {
      columnIndices[mappedKey] = index;
    }
  });

  const candidates: CandidateSheetData[] = [];

  // Parse data rows
  for (let i = 1; i < lines.length; i++) {
    const values = parseCsvLine(lines[i]);
    if (values.length === 0 || values.every((v) => !v || v.trim() === '')) {
      continue; // Skip empty rows
    }

    const candidate: Partial<CandidateSheetData> = {};

    // Extract values based on column indices
    Object.entries(columnIndices).forEach(([key, index]) => {
      const value = values[index]?.trim().replace(/^"|"$/g, '') || '';
      if (key === 'technicalFitScore' || key === 'culturalFitScore' || key === 'averageTotalFit') {
        // Try to parse as number, keep as string if not parseable
        const numValue = parseFloat(value);
        (candidate as any)[key] = isNaN(numValue) ? value : numValue;
      } else {
        (candidate as any)[key] = value;
      }
    });

    // Only add if we have at least a candidate name
    if (candidate.candidate) {
      candidates.push(candidate as CandidateSheetData);
    }
  }

  return candidates;
}

/**
 * Fetch candidates from Google Sheets
 */
export async function fetchCandidatesFromSheet(
  spreadsheetId: string
): Promise<CandidateSheetData[]> {
  try {
    const sheetId = extractSheetId(spreadsheetId);
    if (!sheetId) {
      throw new Error('Invalid Google Sheets ID or URL');
    }

    const csvUrl = getCsvExportUrl(sheetId);

    const response = await axios.get(csvUrl, {
      timeout: 30000,
      headers: {
        'User-Agent': 'Mozilla/5.0',
      },
    });

    const candidates = parseCsvData(response.data);
    return candidates;
  } catch (error: any) {
    console.error('Error fetching candidates from sheet:', error);
    throw new Error(
      `Failed to fetch candidates from sheet: ${error.message}`
    );
  }
}


require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const axios = require('axios');

const prisma = new PrismaClient();

// Test fetching candidates for a job
async function testFetchCandidates() {
  try {
    // You'll need to provide a job ID that has a spreadsheetId
    const jobId = process.argv[2];
    
    if (!jobId) {
      console.log('Usage: node test-fetch-candidates.js <jobId>');
      console.log('Or test with spreadsheet ID directly:');
      console.log('node test-fetch-candidates.js <spreadsheetId> --direct');
      process.exit(1);
    }

    if (process.argv[3] === '--direct') {
      // Test direct fetch with spreadsheet ID
      const spreadsheetId = jobId;
      console.log('Testing direct fetch with spreadsheet ID:', spreadsheetId);
      
      const csvUrl = `https://docs.google.com/spreadsheets/d/${spreadsheetId}/export?format=csv&gid=0`;
      console.log('Fetching from:', csvUrl);
      
      const response = await axios.get(csvUrl, {
        timeout: 30000,
        headers: {
          'User-Agent': 'Mozilla/5.0'
        }
      });

      console.log('✅ Successfully fetched CSV');
      console.log('Data length:', response.data.length);
      
      // Simple parse
      const lines = response.data.split('\n').filter(l => l.trim());
      console.log('Total lines:', lines.length);
      
      if (lines.length > 0) {
        console.log('Headers:', lines[0]);
      }
      
      if (lines.length > 1) {
        console.log('First data row:', lines[1].substring(0, 200));
      }
      
      return;
    }

    // Fetch job and test
    const job = await prisma.job.findUnique({
      where: { id: jobId },
      select: {
        id: true,
        title: true,
        spreadsheetId: true,
        consultancyId: true,
        createdById: true
      }
    });

    if (!job) {
      console.error('❌ Job not found:', jobId);
      process.exit(1);
    }

    console.log('Job found:', job.title);
    console.log('Spreadsheet ID:', job.spreadsheetId || 'NOT SET');
    
    if (!job.spreadsheetId) {
      console.error('❌ No spreadsheet ID for this job');
      process.exit(1);
    }

    // Import and use the sourcing service
    const { SourcingService } = require('./src/services/sourcing.service');
    const sourcingService = new SourcingService();

    console.log('');
    console.log('Fetching candidates from sheet...');
    
    const result = await sourcingService.fetchAndStoreCandidates(
      job.id,
      job.consultancyId,
      job.createdById
    );

    console.log('');
    console.log('✅ Result:', result);
    console.log(`Created: ${result.created}, Skipped: ${result.skipped}`);
    
    if (result.message) {
      console.log('Message:', result.message);
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error.stack);
  } finally {
    await prisma.$disconnect();
  }
}

testFetchCandidates();


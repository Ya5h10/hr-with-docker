const axios = require('axios');

// Test fetching from Google Sheets
const spreadsheetId = '1v5yY4glno7RzOK2nSjw15sVU7fAP5Rc6ZsKhQtSxfMA';
const csvUrl = `https://docs.google.com/spreadsheets/d/${spreadsheetId}/export?format=csv&gid=0`;

console.log('Fetching from:', csvUrl);
console.log('');

axios.get(csvUrl, {
  timeout: 30000,
  headers: {
    'User-Agent': 'Mozilla/5.0'
  }
})
  .then(response => {
    console.log('✅ Successfully fetched CSV data');
    console.log('Data length:', response.data.length);
    console.log('');
    console.log('First 1000 characters:');
    console.log(response.data.substring(0, 1000));
    console.log('');
    
    // Parse CSV
    const lines = response.data.split('\n').filter(line => line.trim());
    console.log('Total lines:', lines.length);
    console.log('');
    
    if (lines.length > 0) {
      console.log('Headers:', lines[0]);
      console.log('');
    }
    
    if (lines.length > 1) {
      console.log('First data row:', lines[1]);
      console.log('');
    }
    
    // Try to parse CSV properly handling multi-line fields
    const parseCsvLine = (line) => {
      const values = [];
      let current = '';
      let inQuotes = false;

      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        const nextChar = line[i + 1];

        if (char === '"') {
          if (inQuotes && nextChar === '"') {
            current += '"';
            i++;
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
      values.push(current);
      return values;
    };

    // Parse all rows properly
    const parseCsvData = (csvText) => {
      const rows = [];
      let currentRow = '';
      let inQuotes = false;
      
      for (let i = 0; i < csvText.length; i++) {
        const char = csvText[i];
        const nextChar = csvText[i + 1];
        
        if (char === '"') {
          if (inQuotes && nextChar === '"') {
            currentRow += '"';
            i++;
          } else {
            inQuotes = !inQuotes;
            currentRow += char;
          }
        } else if (char === '\n' && !inQuotes) {
          if (currentRow.trim()) {
            rows.push(currentRow);
          }
          currentRow = '';
        } else {
          currentRow += char;
        }
      }
      if (currentRow.trim()) {
        rows.push(currentRow);
      }
      return rows;
    };

    const rows = parseCsvData(response.data);
    console.log('Properly parsed rows:', rows.length);
    console.log('');
    
    if (rows.length > 0) {
      const headers = parseCsvLine(rows[0]).map(h => h.trim().replace(/^"|"$/g, ''));
      console.log('Parsed headers:', headers);
      console.log('');
      
      // Show first 3 data rows
      for (let i = 1; i < Math.min(4, rows.length); i++) {
        const values = parseCsvLine(rows[i]);
        console.log(`Row ${i} values count:`, values.length);
        
        const candidate = {};
        headers.forEach((header, index) => {
          const normalizedHeader = header.toLowerCase()
            .replace(/\s+/g, '_')
            .replace(/[^a-z0-9_]/g, '');
          const value = values[index]?.trim().replace(/^"|"$/g, '') || '';
          candidate[normalizedHeader] = value;
          if (value) {
            console.log(`  ${header}: ${value.substring(0, 100)}${value.length > 100 ? '...' : ''}`);
          }
        });
        
        if (candidate.candidate) {
          console.log('');
          console.log('Normalized candidate object:');
          console.log(JSON.stringify(candidate, null, 2));
          console.log('');
        }
      }
    }
  })
  .catch(error => {
    console.error('❌ Error fetching:', error.message);
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    }
  });


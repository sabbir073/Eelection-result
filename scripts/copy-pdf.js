const fs = require('fs');
const path = require('path');

const dir = path.join('C:', 'Users', 'Sabbir Ahmed', 'Downloads');
const files = fs.readdirSync(dir);
const match = files.find(f => f.includes('তালিকা') || f.includes('আহবায়ক'));

if (match) {
  console.log('Found:', match);
  const src = path.join(dir, match);
  const dst = path.join(process.cwd(), 'centers-list.pdf');
  fs.copyFileSync(src, dst);
  console.log('Copied to:', dst);
} else {
  console.log('Not found. Bangla PDFs:');
  const bangla = files.filter(f => f.endsWith('.pdf') && /[^\x00-\x7F]/.test(f));
  bangla.forEach(f => console.log(' -', f));
}

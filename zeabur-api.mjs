import { readFileSync } from 'fs';
import https from 'https';

const cfg = readFileSync('C:/Users/USER/.config/zeabur/cli.yaml', 'utf8');
const token = cfg.split('\n').find(l => l.startsWith('token:')).split(':')[1].trim();

function gql(query, variables = {}) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify({ query, variables });
    const req = https.request({
      hostname: 'api.zeabur.com',
      path: '/graphql',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        'Content-Length': Buffer.byteLength(body)
      }
    }, res => {
      let d = '';
      res.on('data', c => d += c);
      res.on('end', () => resolve(JSON.parse(d)));
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

// Test auth
const me = await gql('{ me { _id username email } }');
console.log('me:', JSON.stringify(me));

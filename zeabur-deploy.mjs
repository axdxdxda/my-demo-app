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

// Step 1: Create project with region
console.log('🚀 建立 Zeabur 專案...');
const projectRes = await gql(`
  mutation CreateProject($name: String!, $region: String!) {
    createProject(name: $name, region: $region) {
      _id
      name
    }
  }
`, { name: 'my-demo-app', region: 'tpe1' });

if (projectRes.errors) {
  console.error('建立專案失敗:', JSON.stringify(projectRes.errors));
  process.exit(1);
}

const project = projectRes.data.createProject;
console.log(`✅ 專案建立成功: ${project.name} (${project._id})`);

// Step 2: Get environment ID
const envRes = await gql(`
  query GetProject($id: ObjectID!) {
    project(_id: $id) {
      environments { _id name }
    }
  }
`, { id: project._id });

const envId = envRes.data.project.environments[0]._id;
console.log(`✅ 環境 ID: ${envId}`);

console.log('\n🎉 專案建立完畢！');
console.log(`\n   專案 ID: ${project._id}`);
console.log(`   環境 ID: ${envId}`);

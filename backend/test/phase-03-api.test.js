const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const request = require('supertest');
const { Client } = require('pg');
const { closeAllPools } = require('../src/db/site-clients');

const repoRoot = path.resolve(__dirname, '../..');
const app = require('../src/app');

function runDocker(args) {
  return execFileSync('docker', ['compose', ...args], {
    cwd: repoRoot,
    stdio: 'pipe',
    encoding: 'utf8'
  });
}

function applySql(containerName, database, relativePath) {
  const sql = require('node:fs').readFileSync(path.join(repoRoot, relativePath), 'utf8');
  execFileSync('docker', ['exec', '-i', containerName, 'psql', '-U', 'postgres', '-d', database], {
    cwd: repoRoot,
    stdio: 'pipe',
    encoding: 'utf8',
    input: sql
  });
}

async function waitForDb(database, port) {
  const deadline = Date.now() + 60000;

  while (Date.now() < deadline) {
    const client = new Client({ host: '127.0.0.1', port, user: 'postgres', password: 'postgres', database });
    try {
      await client.connect();
      await client.end();
      return;
    } catch (_error) {
      try { await client.end(); } catch (_ignored) {}
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
  }

  throw new Error(`Database ${database} khong san sang`);
}

async function getBalance(siteKey, accountNumber) {
  const config = {
    hn: { port: 5433, database: 'bank_hn' },
    dn: { port: 5434, database: 'bank_dn' },
    hcm: { port: 5435, database: 'bank_hcm' }
  }[siteKey];

  const client = new Client({ host: '127.0.0.1', port: config.port, user: 'postgres', password: 'postgres', database: config.database });
  await client.connect();
  const result = await client.query('SELECT so_du FROM tai_khoan WHERE so_tai_khoan = $1', [accountNumber]);
  await client.end();
  return Number(result.rows[0].so_du);
}

test.before(async () => {
  runDocker(['down', '-v', '--remove-orphans']);
  runDocker(['up', '-d', 'postgres-hn', 'postgres-dn', 'postgres-hcm']);

  await waitForDb('bank_hn', 5433);
  await waitForDb('bank_dn', 5434);
  await waitForDb('bank_hcm', 5435);

  applySql('bank-site-hn', 'bank_hn', 'sql/fdw/hn-fdw.sql');
  applySql('bank-site-dn', 'bank_dn', 'sql/fdw/dn-fdw.sql');
  applySql('bank-site-hcm', 'bank_hcm', 'sql/fdw/hcm-fdw.sql');
});

test.after(async () => {
  await closeAllPools();
  runDocker(['down', '-v', '--remove-orphans']);
});

test('api reports va account endpoints tra du lieu', async () => {
  const report = await request(app).get('/api/reports/q1');
  const accounts = await request(app).get('/api/accounts?site=dn');
  const logs = await request(app).get('/api/logs');
  const invalidSite = await request(app).get('/api/accounts?site=abc');

  assert.equal(report.statusCode, 200);
  assert.equal(report.body.data.length, 3);
  assert.equal(accounts.statusCode, 200);
  assert.equal(accounts.body.data.length, 2);
  assert.equal(logs.statusCode, 200);
  assert.ok(logs.body.data.length >= 4);
  assert.equal(invalidSite.statusCode, 400);
});

test('transfer lien chi nhanh thanh cong va cap nhat so du', async () => {
  const beforeSource = await getBalance('hn', '100000001');
  const beforeDestination = await getBalance('dn', '200000001');

  const response = await request(app)
    .post('/api/transfers')
    .send({
      sourceSite: 'hn',
      destinationSite: 'dn',
      sourceAccount: '100000001',
      destinationAccount: '200000001',
      amount: 1500000,
      description: 'Demo transfer runtime'
    });

  assert.equal(response.statusCode, 201);
  assert.equal(response.body.status, 'COMMITTED');

  const afterSource = await getBalance('hn', '100000001');
  const afterDestination = await getBalance('dn', '200000001');

  assert.equal(afterSource, beforeSource - 1500000);
  assert.equal(afterDestination, beforeDestination + 1500000);
});

test('transfer abort khi so du khong du', async () => {
  const response = await request(app)
    .post('/api/transfers')
    .send({
      sourceSite: 'dn',
      destinationSite: 'hcm',
      sourceAccount: '200000002',
      destinationAccount: '300000002',
      amount: 999999999,
      description: 'Should fail'
    });

  assert.equal(response.statusCode, 400);
  assert.equal(response.body.error, 'So du khong du');
});

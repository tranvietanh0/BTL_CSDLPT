const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const request = require('supertest');
const { Client } = require('pg');
const app = require('../src/app');
const { closeAllPools } = require('../src/db/site-clients');

const repoRoot = path.resolve(__dirname, '../..');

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
      await new Promise((resolve) => setTimeout(resolve, 1500));
    }
  }

  throw new Error(`Database ${database} không sẵn sàng`);
}

async function getBalance(port, database, accountNumber) {
  const client = new Client({ host: '127.0.0.1', port, user: 'postgres', password: 'postgres', database });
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

test('có thể xem khách hàng và lịch sử giao dịch theo site', async () => {
  const customers = await request(app).get('/api/customers?site=hn');
  const transactions = await request(app).get('/api/transactions?site=hn&accountNumber=100000001');

  assert.equal(customers.statusCode, 200);
  assert.equal(customers.body.data.length, 2);
  assert.equal(transactions.statusCode, 200);
  assert.ok(transactions.body.data.length >= 1);
});

test('gửi tiền, rút tiền và chuyển cùng chi nhánh cập nhật đúng số dư', async () => {
  const beforeDeposit = await getBalance(5433, 'bank_hn', '100000001');

  const deposit = await request(app).post('/api/deposits').send({
    site: 'hn',
    accountNumber: '100000001',
    amount: 2000000,
    description: 'Gửi tiền test'
  });

  assert.equal(deposit.statusCode, 201);
  const afterDeposit = await getBalance(5433, 'bank_hn', '100000001');
  assert.equal(afterDeposit, beforeDeposit + 2000000);

  const withdraw = await request(app).post('/api/withdrawals').send({
    site: 'hn',
    accountNumber: '100000001',
    amount: 1000000,
    description: 'Rút tiền test'
  });

  assert.equal(withdraw.statusCode, 201);
  const afterWithdraw = await getBalance(5433, 'bank_hn', '100000001');
  assert.equal(afterWithdraw, afterDeposit - 1000000);

  const beforeSource = await getBalance(5433, 'bank_hn', '100000001');
  const beforeDestination = await getBalance(5433, 'bank_hn', '100000002');

  const localTransfer = await request(app).post('/api/local-transfers').send({
    site: 'hn',
    sourceAccount: '100000001',
    destinationAccount: '100000002',
    amount: 500000,
    description: 'Chuyển cùng chi nhánh test'
  });

  assert.equal(localTransfer.statusCode, 201);
  const afterSource = await getBalance(5433, 'bank_hn', '100000001');
  const afterDestination = await getBalance(5433, 'bank_hn', '100000002');
  assert.equal(afterSource, beforeSource - 500000);
  assert.equal(afterDestination, beforeDestination + 500000);
});

test('khóa bản ghi giúp tránh âm số dư khi rút tiền đồng thời', async () => {
  const beforeBalance = await getBalance(5434, 'bank_dn', '200000002');

  const [first, second] = await Promise.all([
    request(app).post('/api/withdrawals').send({
      site: 'dn',
      accountNumber: '200000002',
      amount: 12000000,
      description: 'Concurrent withdraw 1'
    }),
    request(app).post('/api/withdrawals').send({
      site: 'dn',
      accountNumber: '200000002',
      amount: 12000000,
      description: 'Concurrent withdraw 2'
    })
  ]);

  const successCount = [first.statusCode, second.statusCode].filter((status) => status === 201).length;
  const failCount = [first.statusCode, second.statusCode].filter((status) => status === 400).length;
  const afterBalance = await getBalance(5434, 'bank_dn', '200000002');

  assert.equal(successCount, 1);
  assert.equal(failCount, 1);
  assert.equal(afterBalance, beforeBalance - 12000000);
});

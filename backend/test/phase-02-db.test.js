const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
const { Client } = require('pg');

const repoRoot = path.resolve(__dirname, '../..');
const queryRoot = path.join(repoRoot, 'sql', 'queries');

function runDocker(args) {
  return execFileSync('docker', ['compose', ...args], {
    cwd: repoRoot,
    stdio: 'pipe',
    encoding: 'utf8'
  });
}

function applySql(containerName, database, relativePath) {
  const sql = fs.readFileSync(path.join(repoRoot, relativePath), 'utf8');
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
    const client = new Client({
      host: '127.0.0.1',
      port,
      user: 'postgres',
      password: 'postgres',
      database
    });

    try {
      await client.connect();
      await client.end();
      return;
    } catch (_error) {
      try {
        await client.end();
      } catch (_ignored) {
        // noop
      }
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
  }

  throw new Error(`Database ${database} khong healthy dung han`);
}

async function queryRows(sql) {
  const client = new Client({
    host: '127.0.0.1',
    port: 5433,
    user: 'postgres',
    password: 'postgres',
    database: 'bank_hn'
  });

  await client.connect();
  const result = await client.query(sql);
  await client.end();
  return result.rows;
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

test.after(() => {
  runDocker(['down', '-v', '--remove-orphans']);
});

test('q1 tong so du toan he thong dung expected output', async () => {
  const sql = fs.readFileSync(path.join(queryRoot, 'q1-tong-so-du-toan-he-thong.sql'), 'utf8');
  const rows = await queryRows(sql);

  assert.deepEqual(rows, [
    { ma_chi_nhanh: 'CN_HCM', ten_chi_nhanh: 'Chi nhanh Ho Chi Minh', so_tai_khoan: '3', tong_so_du: '124000000' },
    { ma_chi_nhanh: 'CN_HN', ten_chi_nhanh: 'Chi nhanh Ha Noi', so_tai_khoan: '2', tong_so_du: '75000000' },
    { ma_chi_nhanh: 'CN_DN', ten_chi_nhanh: 'Chi nhanh Da Nang', so_tai_khoan: '2', tong_so_du: '53000000' }
  ]);
});

test('q2 q3 q4 q5 tra ve ket qua phan tan co nghia', async () => {
  const q2 = await queryRows(fs.readFileSync(path.join(queryRoot, 'q2-khach-hang-giao-dich-khac-site.sql'), 'utf8'));
  const q3 = await queryRows(fs.readFileSync(path.join(queryRoot, 'q3-top-tai-khoan-giao-dich-nhieu.sql'), 'utf8'));
  const q4 = await queryRows(fs.readFileSync(path.join(queryRoot, 'q4-giao-dich-vuot-nguong-khac-site.sql'), 'utf8'));
  const q5 = await queryRows(fs.readFileSync(path.join(queryRoot, 'q5-doi-soat-lien-site.sql'), 'utf8'));

  assert.deepEqual(q2.map((row) => row.ma_khach_hang), ['KH003', 'KH002', 'KH005', 'KH001']);
  assert.equal(q2[0].tong_tien_lien_site, '15000000');

  assert.deepEqual(q3.slice(0, 3), [
    { so_tai_khoan: '100000001', so_lan_xuat_hien: '4' },
    { so_tai_khoan: '100000002', so_lan_xuat_hien: '3' },
    { so_tai_khoan: '200000001', so_lan_xuat_hien: '3' }
  ]);

  assert.deepEqual(q4.map((row) => row.global_txn_id), ['GTXN_20260317003', 'GTXN_20260317002']);
  assert.deepEqual(q5.map((row) => row.global_txn_id), [
    'GTXN_20260317001',
    'GTXN_20260317002',
    'GTXN_20260317003',
    'GTXN_20260317004'
  ]);
  assert.ok(q5.every((row) => row.record_count === '2' && row.completed_count === '2'));
});

test('site HN chan du lieu sai phan manh bang check constraint', async () => {
  const client = new Client({
    host: '127.0.0.1',
    port: 5433,
    user: 'postgres',
    password: 'postgres',
    database: 'bank_hn'
  });

  await client.connect();

  await assert.rejects(
    client.query(`
      INSERT INTO khach_hang (
        ma_khach_hang,
        ma_chi_nhanh_quan_ly,
        ho_ten,
        ngay_sinh,
        cccd,
        so_dien_thoai,
        email,
        dia_chi,
        ngay_tao,
        trang_thai
      ) VALUES (
        'KH999',
        'CN_HCM',
        'Cross Site Test',
        '1999-01-01',
        '099999999999',
        '0999999999',
        'cross-site@example.com',
        'Test Address',
        '2026-03-17 22:00:00',
        'ACTIVE'
      )
    `),
    (error) => error.code === '23514'
  );

  await client.end();
});

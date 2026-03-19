const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');

const app = require('../src/app');
const { sites, replicatedTables, fragmentedTables } = require('../src/config/sites');

test('health endpoint returns current phase metadata', async () => {
  const response = await request(app).get('/api/health');

  assert.equal(response.statusCode, 200);
  assert.equal(response.body.phase, 'phase-04-bao-cao-va-ban-giao');
  assert.equal(response.body.docker, true);
  assert.equal(response.body.siteCount, 3);
  assert.deepEqual(response.body.replicatedTables, replicatedTables);
  assert.equal(response.body.fragmentedTables.length, fragmentedTables.length);
  assert.equal(Array.isArray(response.body.siteHealth), true);
});

test('site configuration is unique and covers three regions', () => {
  const keys = sites.map((site) => site.key);
  const ports = sites.map((site) => site.port);
  const regions = sites.map((site) => site.region);

  assert.equal(new Set(keys).size, 3);
  assert.equal(new Set(ports).size, 3);
  assert.deepEqual(regions, ['Mien Bac', 'Mien Trung', 'Mien Nam']);
});

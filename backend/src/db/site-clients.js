const { Pool } = require('pg');
const { sites } = require('../config/sites');

function createPool(site) {
  return new Pool({
    host: site.host,
    port: site.port,
    database: process.env[`${site.key.toUpperCase()}_DB_NAME`] || site.dbName,
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 1500
  });
}

const pools = Object.fromEntries(sites.map((site) => [site.key, createPool(site)]));

function getPool(siteKey) {
  const pool = pools[siteKey];

  if (!pool) {
    throw new Error(`Unknown site key: ${siteKey}`);
  }

  return pool;
}

async function querySite(siteKey, sql, params = []) {
  return getPool(siteKey).query(sql, params);
}

async function pingSites() {
  const results = await Promise.all(
    sites.map(async (site) => {
      try {
        await querySite(site.key, 'SELECT 1');
        return { site: site.key, ok: true };
      } catch (error) {
        return { site: site.key, ok: false, error: error.message };
      }
    })
  );

  return results;
}

async function closeAllPools() {
  await Promise.allSettled(Object.values(pools).map((pool) => pool.end()));
}

module.exports = {
  pools,
  getPool,
  querySite,
  pingSites,
  closeAllPools
};

const fs = require('fs');
const path = require('path');
const { pool } = require('../config/db');

const runSqlFile = async (filePath) => {
  const sql = fs.readFileSync(filePath, 'utf8');
  await pool.query(sql);
};

const main = async () => {
  const schemaPath = path.resolve(__dirname, '../../database/schema.sql');
  const seedPath = path.resolve(__dirname, '../../database/seed.sql');
  const withSeed = process.argv.includes('--seed');

  try {
    console.log('Applying database/schema.sql...');
    await runSqlFile(schemaPath);
    console.log('Schema applied successfully.');

    if (withSeed) {
      console.log('Applying database/seed.sql...');
      await runSqlFile(seedPath);
      console.log('Sample seed data inserted successfully.');
    }
  } catch (err) {
    console.error('Database initialization failed:', err);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
};

main();

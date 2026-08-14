import { Pool } from 'pg';
import fs from 'fs';
import path from 'path';

async function initDatabase() {
  const pool = new Pool({
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'triplus123',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    database: process.env.DB_NAME || 'pobo',
  });

  try {
    console.log('Connecting to PostgreSQL database "pobo"...');
    const client = await pool.connect();
    
    const schemaPath = path.join(__dirname, '../lib/schema.sql');
    const sql = fs.readFileSync(schemaPath, 'utf8');

    console.log('Executing database schema script...');
    await client.query(sql);
    console.log('✅ PostgreSQL Database "pobo" tables created/verified successfully!');

    client.release();
  } catch (err: any) {
    console.error('❌ Error initializing database:', err.message);
  } finally {
    await pool.end();
  }
}

initDatabase();

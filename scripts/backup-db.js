// backup-db.js — READ-ONLY database export (safety backup).
// Reads MONGODB_URI from the OLD project's .env (never modifies it),
// connects to MongoDB, and dumps every collection to JSON files.
// The database is only READ — nothing is written to it.
//
// Run:  NODE_PATH="C:/Users/Admin/Desktop/MY ECOMMERCE WEBSITE/node_modules" node backup-db.js "<output-folder>"

const fs = require('fs');
const path = require('path');

const OLD_ENV_FILE = 'C:/Users/Admin/Desktop/MY ECOMMERCE WEBSITE/.env';
const LOCAL_FALLBACK = 'mongodb://127.0.0.1:27017/rollpoint';

function readEnvKey(file, key) {
  const text = fs.readFileSync(file, 'utf8');
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(new RegExp('^\\s*' + key + '\\s*=\\s*(.*)$'));
    if (m) return m[1].trim().replace(/^["']|["']$/g, '');
  }
  return '';
}

async function main() {
  const outDir = process.argv[2];
  if (!outDir) {
    console.error('Usage: node backup-db.js "<output-folder>"');
    process.exit(1);
  }

  let uri = readEnvKey(OLD_ENV_FILE, 'MONGODB_URI');
  let source;
  if (uri && !uri.includes('<username>')) {
    source = 'MongoDB Atlas';
  } else {
    uri = LOCAL_FALLBACK;
    source = 'Local MongoDB (127.0.0.1)';
  }
  console.log('Backup source:', source);
  console.log('Output folder:', outDir);
  console.log('This script only READS the database. Nothing is modified.\n');

  const mongoose = require('mongoose');
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 20000,
    connectTimeoutMS: 20000,
  });

  const db = mongoose.connection.db;
  const cols = await db.listCollections().toArray();
  fs.mkdirSync(outDir, { recursive: true });

  const meta = {
    dumpedAt: new Date().toISOString(),
    source,
    database: 'rollpoint',
    note: 'Export for safety backup. _id values are stored as strings; restore script converts them back to ObjectId.',
    collections: [],
  };

  for (const { name } of cols) {
    const docs = await db.collection(name).find({}).toArray();
    const fileName = name + '.json';
    fs.writeFileSync(path.join(outDir, fileName), JSON.stringify(docs, null, 2), 'utf8');
    meta.collections.push({ name, count: docs.length, file: fileName });
    console.log(`  ${name}: ${docs.length} document(s) -> ${fileName}`);
  }

  fs.writeFileSync(path.join(outDir, 'index.json'), JSON.stringify(meta, null, 2), 'utf8');
  await mongoose.disconnect();
  console.log('\nDONE — backup complete.');
}

main().catch((err) => {
  console.error('BACKUP FAILED:', err.message);
  process.exit(1);
});

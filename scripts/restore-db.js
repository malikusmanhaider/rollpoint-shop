// restore-db.js — restore a JSON backup (made by backup-db.js) back into MongoDB.
// !! Only run this if the user explicitly asks for a restore. It WRITES to the database. !!
//
// Run:  NODE_PATH="C:/Users/Admin/Desktop/MY ECOMMERCE WEBSITE/node_modules" node restore-db.js "<backup-folder>" "<mongodb-uri>"

const fs = require('fs');
const path = require('path');

async function main() {
  const backupDir = process.argv[2];
  const uri = process.argv[3];
  if (!backupDir || !uri) {
    console.error('Usage: node restore-db.js "<backup-folder>" "<mongodb-uri>"');
    console.error('Example URI: mongodb+srv://<user>:<pass>@cluster0.mongodb.net/rollpoint');
    process.exit(1);
  }

  const meta = JSON.parse(fs.readFileSync(path.join(backupDir, 'index.json'), 'utf8'));
  console.log('Backup made at :', meta.dumpedAt);
  console.log('Collections    :', meta.collections.map((c) => `${c.name}(${c.count})`).join(', '));
  console.log('This will UPSERT these documents into the database above.\n');

  const mongoose = require('mongoose');
  const { ObjectId } = require('mongodb');
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 20000 });
  const db = mongoose.connection.db;

  for (const col of meta.collections) {
    const file = path.join(backupDir, col.file);
    const docs = JSON.parse(fs.readFileSync(file, 'utf8'));
    let restored = 0;
    for (const doc of docs) {
      if (doc._id && typeof doc._id === 'string' && /^[a-f0-9]{24}$/i.test(doc._id)) {
        doc._id = new ObjectId(doc._id);
      }
      await db.collection(col.name).replaceOne({ _id: doc._id }, doc, { upsert: true });
      restored++;
    }
    console.log(`  ${col.name}: ${restored}/${docs.length} restored`);
  }

  await mongoose.disconnect();
  console.log('\nDONE — restore complete.');
}

main().catch((err) => {
  console.error('RESTORE FAILED:', err.message);
  process.exit(1);
});

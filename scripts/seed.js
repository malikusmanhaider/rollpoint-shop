// Manual seed script: run via `npm run seed`
// Only creates initial Admin & Setting if database is empty; never overwrites existing data.
import 'dotenv/config';
import mongoose from 'mongoose';
import Admin from '../lib/models/Admin.js';
import Setting from '../lib/models/Setting.js';

async function run() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('MONGODB_URI is required in .env.local');
    process.exit(1);
  }
  await mongoose.connect(uri);

  const adminCount = await Admin.countDocuments();
  if (adminCount === 0) {
    const email = process.env.DEFAULT_ADMIN_EMAIL || 'malikusmanhaider0346@gmail.com';
    const password = process.env.DEFAULT_ADMIN_PASSWORD || 'change_this_password';
    await Admin.create({
      name: process.env.DEFAULT_ADMIN_NAME || 'Store Admin',
      email,
      password,
      role: 'superadmin',
    });
    console.log('Created initial admin:', email);
  }

  const settingExists = await Setting.findOne({ key: 'main_settings' });
  if (!settingExists) {
    await Setting.create({
      key: 'main_settings',
      websiteName: process.env.STORE_NAME || 'QARVAN',
      shippingRate: parseInt(process.env.FLAT_SHIPPING_RATE || '320', 10),
    });
    console.log('Created initial website settings.');
  }

  await mongoose.disconnect();
  console.log('Seed check complete.');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});


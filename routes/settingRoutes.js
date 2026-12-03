const express = require('express');
const router = express.Router();
const Setting = require('../models/Setting');
const { requireAdmin } = require('../middleware/auth');
const cache = require('../utils/cache');

const mongoose = require('mongoose');
const { memoryStore } = require('../utils/memoryStore');

// GET /api/settings (Public website configuration)
router.get('/', async (req, res) => {
  try {
    const cached = cache.get('settings:main');
    if (cached) {
      res.setHeader('Cache-Control', 'public, max-age=30, stale-while-revalidate=120');
      return res.json({ ok: true, settings: cached });
    }

    if (mongoose.connection.readyState === 1) {
      let settings = await Setting.findOne({ key: 'main_settings' }).lean();
      if (!settings) {
        const created = await Setting.create({
          key: 'main_settings',
          websiteName: process.env.STORE_NAME || 'RollsPoint',
          tagline: 'Counter supplies, delivered.',
          whatsappNumber: process.env.WHATSAPP_NUMBER || '0308 9134302',
          whatsappIntl: process.env.WHATSAPP_INTL || '923089134302',
          contactEmail: process.env.STORE_EMAIL || 'malikusmanhaider0346@gmail.com',
          contactAddress: process.env.STORE_ADDRESS || 'Rehmat Plaza, Pakistan Town Phase 2 Rd, near Allah Wali Masjid, Phase 2 Islamabad, 45720, Pakistan',
          googleMapsUrl: process.env.GOOGLE_MAPS_URL || 'https://maps.app.goo.gl/N9xDnGzuN3n8PbCD6?g_st=awb',
          contactHours: process.env.STORE_HOURS || 'Mon–Sat · 10:00 am – 8:00 pm',
          shippingRate: parseInt(process.env.FLAT_SHIPPING_RATE || '330', 10)
        });
        settings = created.toObject();
      }
      cache.set('settings:main', settings, 120000);
      res.setHeader('Cache-Control', 'public, max-age=30, stale-while-revalidate=120');
      return res.json({ ok: true, settings });
    }

    await memoryStore.init();
    cache.set('settings:main', memoryStore.settings, 120000);
    return res.json({ ok: true, settings: memoryStore.settings });
  } catch (err) {
    console.error('Get settings error:', err);
    return res.status(500).json({ ok: false, error: 'Failed to fetch website settings.' });
  }
});

// PUT /api/settings (Admin updates website settings & theme)
router.put('/', requireAdmin, async (req, res) => {
  try {
    const updateFields = req.body;
    delete updateFields._id;
    delete updateFields.key;

    if (mongoose.connection.readyState === 1) {
      let settings = await Setting.findOneAndUpdate(
        { key: 'main_settings' },
        updateFields,
        { new: true, upsert: true, runValidators: true }
      ).lean();
      cache.invalidate('settings:');
      return res.json({
        ok: true,
        message: 'Website settings updated successfully',
        settings
      });
    }

    await memoryStore.init();
    memoryStore.settings = { ...memoryStore.settings, ...updateFields };
    cache.invalidate('settings:');
    return res.json({
      ok: true,
      message: 'Website settings updated successfully',
      settings: memoryStore.settings
    });
  } catch (err) {
    console.error('Update settings error:', err);
    return res.status(500).json({ ok: false, error: 'Failed to update website settings.' });
  }
});

module.exports = router;

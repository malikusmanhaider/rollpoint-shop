require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const zlib = require('zlib');
const { connectDB } = require('./config/db');
const Product = require('./models/Product');

// Route Handlers
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const settingRoutes = require('./routes/settingRoutes');
const uploadRoutes = require('./routes/uploadRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Security & Parsing Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-admin-token']
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Lightweight Gzip Compression for JSON, HTML, CSS, JS responses
app.use((req, res, next) => {
  const acceptEncoding = req.headers['accept-encoding'] || '';
  if (!acceptEncoding.includes('gzip') || req.method === 'HEAD') return next();

  const origSend = res.send.bind(res);
  const origJson = res.json.bind(res);

  function sendGzipped(body, isJson) {
    if (res.headersSent) return;
    if (isJson && typeof body !== 'string' && !Buffer.isBuffer(body)) {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      body = JSON.stringify(body);
    }
    const contentType = res.getHeader('Content-Type') || '';
    const isCompressible = /json|text|javascript|xml|svg/i.test(String(contentType));
    const buf = Buffer.isBuffer(body) ? body : Buffer.from(String(body || ''));
    if (!isCompressible || buf.length < 1024) {
      return origSend(buf);
    }
    zlib.gzip(buf, (err, compressed) => {
      if (err) return origSend(buf);
      res.setHeader('Content-Encoding', 'gzip');
      res.setHeader('Vary', 'Accept-Encoding');
      res.removeHeader('Content-Length');
      return origSend(compressed);
    });
  }

  res.json = (body) => sendGzipped(body, true);
  res.send = (body) => {
    if (typeof body === 'string' || Buffer.isBuffer(body)) {
      return sendGzipped(body, false);
    }
    return origSend(body);
  };
  next();
});

// Static Assets Hosting (Public folder) with browser caching for JS/CSS/Images
app.use(express.static(path.join(__dirname, 'public'), {
  maxAge: '7d',
  etag: true,
  setHeaders(res, filePath) {
    if (filePath.endsWith('.html')) {
      res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
    }
  }
}));
app.use('/uploads', express.static(path.join(__dirname, 'public', 'uploads'), {
  maxAge: '30d',
  etag: true
}));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/settings', settingRoutes);
app.use('/api/upload', uploadRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    timestamp: new Date().toISOString(),
    store: process.env.STORE_NAME || 'Rolls Point',
    version: '1.0.0'
  });
});

// Dynamic Open Graph preview for individual product sharing (e.g. WhatsApp, Facebook, Twitter)
app.get(['/product/:slug', '/p/:slug'], async (req, res) => {
  const { slug } = req.params;
  const userAgent = req.get('user-agent') || '';
  const isBot = /whatsapp|facebookexternalhit|facebot|twitterbot|linkedinbot|telegrambot|slackbot|discordbot|googlebot|bingbot|applebot/i.test(userAgent);

  // If a real human browser opens the link, redirect to the client-side SPA hash route
  if (!isBot) {
    return res.redirect(`/#/product/${encodeURIComponent(slug)}`);
  }

  try {
    const product = await Product.findOne({ $or: [{ slug }, { id: slug }] }).lean();
    if (!product) {
      return res.sendFile(path.join(__dirname, 'public', 'index.html'));
    }

    let html = fs.readFileSync(path.join(__dirname, 'public', 'index.html'), 'utf8');

    const title = `${product.name} — Rs. ${Number(product.price || 0).toLocaleString()} | Rolls Point`;
    const desc = product.shortDescription || (product.description ? product.description.replace(/<[^>]*>/g, '').substring(0, 155) : '') || `Order ${product.name} for Rs. ${Number(product.price || 0).toLocaleString()} at Rolls Point. Cash on Delivery nationwide!`;
    const image = (product.images && product.images.length > 0) ? product.images[0] : 'https://rollspoint.onrender.com/rolls-point-preview.jpg?v=3';
    const prodUrl = `https://rollspoint.onrender.com/product/${encodeURIComponent(product.slug || slug)}`;

    html = html
      .replace(/<title>.*?<\/title>/i, `<title>${title}</title>`)
      .replace(/<meta name="title" content=".*?"/i, `<meta name="title" content="${title}"`)
      .replace(/<meta name="description" content=".*?"/i, `<meta name="description" content="${desc}"`)
      .replace(/<meta property="og:title" content=".*?"/i, `<meta property="og:title" content="${title}"`)
      .replace(/<meta property="og:description" content=".*?"/i, `<meta property="og:description" content="${desc}"`)
      .replace(/<meta property="og:image" content=".*?"/i, `<meta property="og:image" content="${image}"`)
      .replace(/<meta property="og:image:secure_url" content=".*?"/i, `<meta property="og:image:secure_url" content="${image}"`)
      .replace(/<meta property="og:url" content=".*?"/i, `<meta property="og:url" content="${prodUrl}"`)
      .replace(/<meta name="twitter:title" content=".*?"/i, `<meta name="twitter:title" content="${title}"`)
      .replace(/<meta name="twitter:description" content=".*?"/i, `<meta name="twitter:description" content="${desc}"`)
      .replace(/<meta name="twitter:image" content=".*?"/i, `<meta name="twitter:image" content="${image}"`)
      .replace(/<meta itemprop="name" content=".*?"/i, `<meta itemprop="name" content="${title}"`)
      .replace(/<meta itemprop="description" content=".*?"/i, `<meta itemprop="description" content="${desc}"`)
      .replace(/<meta itemprop="image" content=".*?"/i, `<meta itemprop="image" content="${image}"`);

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.send(html);
  } catch (err) {
    console.error('Error rendering product OG preview:', err);
    return res.sendFile(path.join(__dirname, 'public', 'index.html'));
  }
});

// Root fallback to index.html for single-page app
app.use((req, res) => {
  // If API request not matched, return 404 JSON
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ ok: false, error: `API endpoint '${req.path}' not found.` });
  }
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Centralized Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err);
  res.status(err.status || 500).json({
    ok: false,
    error: err.message || 'Internal Server Error'
  });
});

// Start Server & Connect Database
async function startServer() {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`
=====================================================
🚀 ROLLSPOINT E-COMMERCE SERVER RUNNING
=====================================================
📡 Port:        http://localhost:${PORT}
🛍️ Customer UI: http://localhost:${PORT}/#/
🔐 Admin Panel: http://localhost:${PORT}/#/admin
📊 Health:      http://localhost:${PORT}/api/health
=====================================================
    `);
  });
}

startServer();

module.exports = app;

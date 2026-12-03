const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Product = require('../models/Product');
const Review = require('../models/Review');
const Category = require('../models/Category');
const { requireAdmin } = require('../middleware/auth');
const { memoryStore } = require('../utils/memoryStore');
const cache = require('../utils/cache');

function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-');
}

// -------------------------------------------------------------
// PUBLIC ROUTES
// -------------------------------------------------------------

// GET /api/products/categories
router.get('/categories', async (req, res) => {
  try {
    const includeAll = req.query.includeAll === 'true';
    const cacheKey = `categories:${includeAll}`;
    const cached = cache.get(cacheKey);
    if (cached) {
      res.setHeader('Cache-Control', 'public, max-age=30, stale-while-revalidate=120');
      return res.json({ ok: true, categories: cached });
    }

    let products = [];
    let dbCategories = [];

    if (mongoose.connection.readyState === 1) {
      [dbCategories, products] = await Promise.all([
        Category.find().sort({ createdAt: 1 }).lean(),
        Product.find(includeAll ? {} : { isPublished: true }).select('category categoryName').lean()
      ]);
    } else {
      await memoryStore.init();
      dbCategories = memoryStore.categories || [];
      products = includeAll ? memoryStore.products : memoryStore.products.filter(p => p.isPublished);
    }

    const categoryMap = new Map();
    dbCategories.forEach(c => {
      categoryMap.set(c.slug, { slug: c.slug, name: c.name, tagline: c.tagline || '', image: c.image || '', count: 0 });
    });

    products.forEach(p => {
      if (categoryMap.has(p.category)) {
        const item = categoryMap.get(p.category);
        item.count += 1;
      } else if (p.category) {
        categoryMap.set(p.category, {
          slug: p.category,
          name: p.categoryName || p.category.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
          tagline: '',
          image: '',
          count: 1
        });
      }
    });

    const categories = Array.from(categoryMap.values());
    cache.set(cacheKey, categories, 60000);
    res.setHeader('Cache-Control', 'public, max-age=30, stale-while-revalidate=120');
    return res.json({ ok: true, categories });
  } catch (err) {
    console.error('Get categories error:', err);
    return res.status(500).json({ ok: false, error: 'Failed to fetch categories.' });
  }
});

// POST /api/products/categories (Admin Only)
router.post('/categories', requireAdmin, async (req, res) => {
  try {
    const { name, slug: customSlug, tagline, image } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ ok: false, error: 'Category name is required.' });
    }

    let slug = customSlug ? slugify(customSlug) : slugify(name);
    if (!slug) slug = `cat-${Date.now()}`;

    if (mongoose.connection.readyState === 1) {
      const existingSlug = await Category.findOne({ slug });
      if (existingSlug) {
        return res.status(400).json({ ok: false, error: `Category with slug "${slug}" already exists.` });
      }
      const existingName = await Category.findOne({ name: new RegExp(`^${name.trim()}$`, 'i') });
      if (existingName) {
        return res.status(400).json({ ok: false, error: `Category with name "${name.trim()}" already exists.` });
      }

      const newCategory = new Category({
        name: name.trim(),
        slug,
        tagline: tagline ? tagline.trim() : '',
        image: image ? image.trim() : ''
      });
      await newCategory.save();
      cache.invalidate('categories:');
      return res.status(201).json({ ok: true, message: 'Category created successfully', category: newCategory });
    }

    await memoryStore.init();
    const existing = memoryStore.categories.find(c => c.slug === slug || c.name.toLowerCase() === name.trim().toLowerCase());
    if (existing) {
      return res.status(400).json({ ok: false, error: `Category "${name.trim()}" already exists.` });
    }
    const newCategory = {
      name: name.trim(),
      slug,
      tagline: tagline ? tagline.trim() : '',
      image: image ? image.trim() : ''
    };
    memoryStore.categories.push(newCategory);
    return res.status(201).json({ ok: true, message: 'Category created successfully', category: newCategory });
  } catch (err) {
    console.error('Create category error:', err);
    return res.status(500).json({ ok: false, error: err.message || 'Failed to create category.' });
  }
});

// PUT /api/products/categories/:slug (Admin Only)
router.put('/categories/:slug', requireAdmin, async (req, res) => {
  try {
    const oldSlug = req.params.slug;
    const { name, slug: newSlugInput, tagline, image } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ ok: false, error: 'Category name is required.' });
    }

    const trimmedName = name.trim();
    let newSlug = newSlugInput ? slugify(newSlugInput) : (oldSlug || slugify(trimmedName));

    if (mongoose.connection.readyState === 1) {
      const category = await Category.findOne({ slug: oldSlug });
      if (!category) {
        return res.status(404).json({ ok: false, error: 'Category not found.' });
      }

      if (newSlug !== oldSlug) {
        const slugExists = await Category.findOne({ slug: newSlug });
        if (slugExists) {
          return res.status(400).json({ ok: false, error: `Category with slug "${newSlug}" already exists.` });
        }
      }

      const nameExists = await Category.findOne({
        name: new RegExp(`^${trimmedName}$`, 'i'),
        _id: { $ne: category._id }
      });
      if (nameExists) {
        return res.status(400).json({ ok: false, error: `Category with name "${trimmedName}" already exists.` });
      }

      category.name = trimmedName;
      category.slug = newSlug;
      category.tagline = tagline ? tagline.trim() : '';
      if (image !== undefined) category.image = image.trim();
      await category.save();

      // Cascade update to products if slug or name changed
      await Product.updateMany(
        { category: oldSlug },
        { $set: { category: newSlug, categoryName: trimmedName } }
      );
      cache.invalidate('categories:');
      cache.invalidate('products:');

      return res.json({ ok: true, message: 'Category updated successfully', category });
    }

    // Memory Store fallback
    await memoryStore.init();
    const catIndex = memoryStore.categories.findIndex(c => c.slug === oldSlug);
    if (catIndex === -1) {
      return res.status(404).json({ ok: false, error: 'Category not found.' });
    }

    if (newSlug !== oldSlug && memoryStore.categories.some(c => c.slug === newSlug)) {
      return res.status(400).json({ ok: false, error: `Category with slug "${newSlug}" already exists.` });
    }

    if (memoryStore.categories.some((c, idx) => idx !== catIndex && c.name.toLowerCase() === trimmedName.toLowerCase())) {
      return res.status(400).json({ ok: false, error: `Category with name "${trimmedName}" already exists.` });
    }

    memoryStore.categories[catIndex] = {
      name: trimmedName,
      slug: newSlug,
      tagline: tagline ? tagline.trim() : '',
      image: image !== undefined ? image.trim() : (memoryStore.categories[catIndex].image || '')
    };

    memoryStore.products.forEach(p => {
      if (p.category === oldSlug) {
        p.category = newSlug;
        p.categoryName = trimmedName;
      }
    });

    return res.json({ ok: true, message: 'Category updated successfully', category: memoryStore.categories[catIndex] });
  } catch (err) {
    console.error('Update category error:', err);
    return res.status(500).json({ ok: false, error: err.message || 'Failed to update category.' });
  }
});

// DELETE /api/products/categories/:slug (Admin Only)
router.delete('/categories/:slug', requireAdmin, async (req, res) => {
  try {
    const { slug } = req.params;
    const { action, targetCategorySlug } = req.body || {};

    if (!slug) {
      return res.status(400).json({ ok: false, error: 'Category slug is required.' });
    }

    if (mongoose.connection.readyState === 1) {
      // Find category
      const category = await Category.findOne({ slug });
      const productsInCategory = await Product.find({ category: slug });
      const prodCount = productsInCategory.length;

      if (prodCount > 0) {
        if (action === 'shift') {
          if (!targetCategorySlug || targetCategorySlug === slug) {
            return res.status(400).json({ ok: false, error: 'Please choose a valid destination category to shift products to.' });
          }
          const targetCategory = await Category.findOne({ slug: targetCategorySlug });
          const targetName = targetCategory ? targetCategory.name : targetCategorySlug.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());

          await Product.updateMany(
            { category: slug },
            { $set: { category: targetCategorySlug, categoryName: targetName } }
          );
        } else if (action === 'delete') {
          const productIds = productsInCategory.map(p => p.id);
          const productSlugs = productsInCategory.map(p => p.slug);
          await Review.deleteMany({
            $or: [
              { productId: { $in: productIds } },
              { productSlug: { $in: productSlugs } }
            ]
          });
          await Product.deleteMany({ category: slug });
        } else {
          return res.status(400).json({
            ok: false,
            error: `This category contains ${prodCount} product(s). Please specify whether to "shift" them or permanently "delete" them.`
          });
        }
      }

      if (category) {
        await Category.deleteOne({ _id: category._id });
      } else {
        await Category.deleteMany({ slug: new RegExp(`^${slug}$`, 'i') });
      }
      cache.invalidate('categories:');
      cache.invalidate('products:');

      return res.json({
        ok: true,
        message: prodCount > 0
          ? (action === 'shift'
              ? `Shifted ${prodCount} product(s) to "${targetCategorySlug}" and deleted category "${slug}".`
              : `Permanently deleted category "${slug}" and all ${prodCount} product(s).`)
          : `Category "${slug}" deleted successfully.`
      });
    }

    // Memory Store fallback
    await memoryStore.init();
    const productsInCategory = memoryStore.products.filter(p => p.category === slug);
    const prodCount = productsInCategory.length;

    if (prodCount > 0) {
      if (action === 'shift') {
        if (!targetCategorySlug || targetCategorySlug === slug) {
          return res.status(400).json({ ok: false, error: 'Please choose a valid destination category to shift products to.' });
        }
        const targetCat = memoryStore.categories.find(c => c.slug === targetCategorySlug);
        const targetName = targetCat ? targetCat.name : targetCategorySlug;
        memoryStore.products.forEach(p => {
          if (p.category === slug) {
            p.category = targetCategorySlug;
            p.categoryName = targetName;
          }
        });
      } else if (action === 'delete') {
        const prodIds = productsInCategory.map(p => p.id);
        const prodSlugs = productsInCategory.map(p => p.slug);
        memoryStore.reviews = memoryStore.reviews.filter(r => !prodIds.includes(r.productId) && !prodSlugs.includes(r.productSlug));
        memoryStore.products = memoryStore.products.filter(p => p.category !== slug);
      } else {
        return res.status(400).json({
          ok: false,
          error: `This category contains ${prodCount} product(s). Please specify whether to "shift" them or permanently "delete" them.`
        });
      }
    }

    memoryStore.categories = (memoryStore.categories || []).filter(c => c.slug !== slug);
    return res.json({
      ok: true,
      message: prodCount > 0
        ? (action === 'shift'
            ? `Shifted ${prodCount} product(s) and deleted category.`
            : `Permanently deleted category and all ${prodCount} product(s).`)
        : `Category deleted successfully.`
    });
  } catch (err) {
    console.error('Delete category error:', err);
    return res.status(500).json({ ok: false, error: err.message || 'Failed to delete category.' });
  }
});

// GET /api/products
router.get('/', async (req, res) => {
  try {
    const { category, q, inStockOnly, featuredOnly, sort, limit } = req.query;
    const cacheKey = `products:list:${req.originalUrl}`;
    const cached = cache.get(cacheKey);
    if (cached) {
      res.setHeader('Cache-Control', 'public, max-age=20, stale-while-revalidate=60');
      return res.json({ ok: true, count: cached.length, products: cached });
    }

    if (mongoose.connection.readyState === 1) {
      const query = { isPublished: true };
      if (category) query.category = category;
      if (inStockOnly === 'true' || inStockOnly === true) query.stock = { $gt: 0 };
      if (featuredOnly === 'true' || featuredOnly === true) query.featured = true;
      if (q && q.trim()) {
        const searchRegex = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        query.$or = [
          { name: searchRegex },
          { shortDescription: searchRegex },
          { description: searchRegex },
          { category: searchRegex },
          { keywords: { $in: [searchRegex] } }
        ];
      }

      let sortOption = {};
      switch (sort) {
        case 'price-asc': sortOption = { price: 1 }; break;
        case 'price-desc': sortOption = { price: -1 }; break;
        case 'rating': sortOption = { rating: -1, reviewCount: -1 }; break;
        case 'newest': sortOption = { createdAt: -1 }; break;
        default: sortOption = { featured: -1, rating: -1, createdAt: -1 };
      }

      let queryBuilder = Product.find(query).sort(sortOption).lean();
      if (limit) {
        const numLimit = parseInt(limit, 10);
        if (!isNaN(numLimit) && numLimit > 0) queryBuilder = queryBuilder.limit(numLimit);
      }

      const products = await queryBuilder.exec();
      cache.set(cacheKey, products, 60000);
      res.setHeader('Cache-Control', 'public, max-age=20, stale-while-revalidate=60');
      return res.json({ ok: true, count: products.length, products });
    }

    // Memory Store Fallback
    await memoryStore.init();
    let list = memoryStore.products.filter(p => p.isPublished);

    if (category) list = list.filter(p => p.category === category);
    if (inStockOnly === 'true' || inStockOnly === true) list = list.filter(p => p.stock > 0);
    if (featuredOnly === 'true' || featuredOnly === true) list = list.filter(p => p.featured);
    if (q && q.trim()) {
      const queryLower = q.trim().toLowerCase();
      list = list.filter(p =>
        p.name.toLowerCase().includes(queryLower) ||
        p.shortDescription.toLowerCase().includes(queryLower) ||
        p.category.toLowerCase().includes(queryLower) ||
        (p.keywords || []).some(k => k.toLowerCase().includes(queryLower))
      );
    }

    switch (sort) {
      case 'price-asc': list.sort((a, b) => a.price - b.price); break;
      case 'price-desc': list.sort((a, b) => b.price - a.price); break;
      case 'rating': list.sort((a, b) => b.rating - a.rating); break;
      case 'newest': list.reverse(); break;
      default: list.sort((a, b) => (b.featured - a.featured) || (b.rating - a.rating));
    }

    if (limit) {
      const numLimit = parseInt(limit, 10);
      if (!isNaN(numLimit) && numLimit > 0) list = list.slice(0, numLimit);
    }

    return res.json({ ok: true, count: list.length, products: list });
  } catch (err) {
    console.error('Get products error:', err);
    return res.status(500).json({ ok: false, error: 'Failed to fetch products.' });
  }
});

// GET /api/products/:slug
router.get('/:slug', async (req, res) => {
  try {
    const { slug } = req.params;
    const cacheKey = `products:slug:${slug}`;
    const cached = cache.get(cacheKey);
    if (cached) {
      res.setHeader('Cache-Control', 'public, max-age=20, stale-while-revalidate=60');
      return res.json({ ok: true, product: cached });
    }

    if (mongoose.connection.readyState === 1) {
      const product = await Product.findOne({ slug }).lean();
      if (!product) return res.status(404).json({ ok: false, error: 'Product not found.' });

      const approvedReviews = await Review.find({
        $or: [{ productSlug: product.slug }, { productId: product.id }],
        status: 'approved'
      }).sort({ date: -1 }).lean();

      product.reviews = approvedReviews;
      cache.set(cacheKey, product, 60000);
      res.setHeader('Cache-Control', 'public, max-age=20, stale-while-revalidate=60');
      return res.json({ ok: true, product });
    }

    await memoryStore.init();
    const product = memoryStore.products.find(p => p.slug === slug);
    if (!product) return res.status(404).json({ ok: false, error: 'Product not found.' });

    const approvedReviews = memoryStore.reviews.filter(
      r => (r.productSlug === slug || r.productId === product.id) && r.status === 'approved'
    );

    return res.json({ ok: true, product: { ...product, reviews: approvedReviews } });
  } catch (err) {
    return res.status(500).json({ ok: false, error: 'Failed to fetch product.' });
  }
});

// GET /api/products/id/:id
router.get('/id/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (mongoose.connection.readyState === 1) {
      const product = await Product.findOne({ id });
      if (!product) return res.status(404).json({ ok: false, error: 'Product not found.' });
      return res.json({ ok: true, product });
    }

    await memoryStore.init();
    const product = memoryStore.products.find(p => p.id === id);
    if (!product) return res.status(404).json({ ok: false, error: 'Product not found.' });
    return res.json({ ok: true, product });
  } catch (err) {
    return res.status(500).json({ ok: false, error: 'Failed to fetch product.' });
  }
});

// -------------------------------------------------------------
// ADMIN PROTECTED ROUTES
// -------------------------------------------------------------

// GET /api/products/admin/all
router.get('/admin/all', requireAdmin, async (req, res) => {
  try {
    const { category, search } = req.query;

    if (mongoose.connection.readyState === 1) {
      const query = {};
      if (category) query.category = category;
      if (search && search.trim()) {
        const searchRegex = new RegExp(search.trim(), 'i');
        query.$or = [{ name: searchRegex }, { id: searchRegex }, { slug: searchRegex }, { category: searchRegex }];
      }
      const products = await Product.find(query).sort({ createdAt: -1 });
      return res.json({ ok: true, count: products.length, products });
    }

    await memoryStore.init();
    let list = [...memoryStore.products];
    if (category) list = list.filter(p => p.category === category);
    if (search && search.trim()) {
      const s = search.trim().toLowerCase();
      list = list.filter(p => p.name.toLowerCase().includes(s) || p.id.toLowerCase().includes(s) || p.slug.toLowerCase().includes(s));
    }
    return res.json({ ok: true, count: list.length, products: list });
  } catch (err) {
    return res.status(500).json({ ok: false, error: 'Failed to fetch admin products.' });
  }
});

// POST /api/products
router.post('/', requireAdmin, async (req, res) => {
  try {
    const {
      name,
      slug: customSlug,
      price,
      oldPrice,
      category,
      categoryName,
      stock,
      shortDescription,
      description,
      specifications,
      images,
      keywords,
      featured,
      isPublished,
      variationTitle,
      variations
    } = req.body;

    if (!name || price === undefined || !category) {
      return res.status(400).json({ ok: false, error: 'Product name, price, and category are required.' });
    }

    let slug = customSlug ? slugify(customSlug) : slugify(name);

    // Format variations if provided
    let cleanVariations = [];
    if (Array.isArray(variations)) {
      cleanVariations = variations.map(v => ({
        name: (v.name || '').trim(),
        price: v.price !== undefined && v.price !== null && v.price !== '' ? Number(v.price) : null,
        oldPrice: v.oldPrice !== undefined && v.oldPrice !== null && v.oldPrice !== '' ? Number(v.oldPrice) : null,
        image: v.image || '',
        stock: v.stock !== undefined && v.stock !== null && v.stock !== '' ? Number(v.stock) : null
      })).filter(v => v.name.length > 0);
    }

    if (mongoose.connection.readyState === 1) {
      let existingSlug = await Product.findOne({ slug });
      if (existingSlug) slug = `${slug}-${Date.now().toString().slice(-4)}`;
      const count = await Product.countDocuments();
      const id = `rp-${100 + count + 1}`;

      const newProduct = new Product({
        id,
        name: name.trim(),
        slug,
        price: Number(price),
        oldPrice: oldPrice ? Number(oldPrice) : null,
        category: category.trim(),
        categoryName: categoryName || category,
        stock: stock !== undefined ? Number(stock) : 0,
        shortDescription: shortDescription || '',
        description: description || '',
        specifications: specifications || {},
        images: Array.isArray(images) && images.length > 0 ? images : [`https://picsum.photos/seed/${slug}/640/640.jpg`],
        keywords: Array.isArray(keywords) ? keywords : (keywords ? keywords.split(',').map(k => k.trim()) : []),
        featured: Boolean(featured),
        isPublished: isPublished !== undefined ? Boolean(isPublished) : true,
        variationTitle: variationTitle ? variationTitle.trim() : 'Color Family',
        variations: cleanVariations
      });

      await newProduct.save();
      cache.invalidate('products:');
      cache.invalidate('categories:');
      return res.status(201).json({ ok: true, message: 'Product created successfully', product: newProduct });
    }

    await memoryStore.init();
    let existingSlug = memoryStore.products.find(p => p.slug === slug);
    if (existingSlug) slug = `${slug}-${Date.now().toString().slice(-4)}`;
    const id = `rp-${100 + memoryStore.products.length + 1}`;

    const newProduct = {
      id,
      name: name.trim(),
      slug,
      price: Number(price),
      oldPrice: oldPrice ? Number(oldPrice) : null,
      category: category.trim(),
      categoryName: categoryName || category,
      stock: stock !== undefined ? Number(stock) : 0,
      shortDescription: shortDescription || '',
      description: description || '',
      specifications: specifications || {},
      images: Array.isArray(images) && images.length > 0 ? images : [`https://picsum.photos/seed/${slug}/640/640.jpg`],
      keywords: Array.isArray(keywords) ? keywords : (keywords ? keywords.split(',').map(k => k.trim()) : []),
      featured: Boolean(featured),
      isPublished: isPublished !== undefined ? Boolean(isPublished) : true,
      variationTitle: variationTitle ? variationTitle.trim() : 'Color Family',
      variations: cleanVariations,
      rating: 5.0,
      reviewCount: 0,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    memoryStore.products.unshift(newProduct);
    return res.status(201).json({ ok: true, message: 'Product created successfully', product: newProduct });
  } catch (err) {
    console.error('Create product error:', err);
    return res.status(500).json({ ok: false, error: err.message || 'Failed to create product.' });
  }
});

// PUT /api/products/:id
router.put('/:id', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = { ...req.body };

    if (updateData.price !== undefined) updateData.price = Number(updateData.price);
    if (updateData.oldPrice !== undefined) updateData.oldPrice = updateData.oldPrice ? Number(updateData.oldPrice) : null;
    if (updateData.stock !== undefined) updateData.stock = Number(updateData.stock);

    if (Array.isArray(updateData.variations)) {
      updateData.variations = updateData.variations.map(v => ({
        name: (v.name || '').trim(),
        price: v.price !== undefined && v.price !== null && v.price !== '' ? Number(v.price) : null,
        oldPrice: v.oldPrice !== undefined && v.oldPrice !== null && v.oldPrice !== '' ? Number(v.oldPrice) : null,
        image: v.image || '',
        stock: v.stock !== undefined && v.stock !== null && v.stock !== '' ? Number(v.stock) : null
      })).filter(v => v.name.length > 0);
    }
    if (updateData.variationTitle) {
      updateData.variationTitle = updateData.variationTitle.trim();
    }

    if (mongoose.connection.readyState === 1) {
      const product = await Product.findOneAndUpdate(
        { $or: [{ id }, { _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }] },
        updateData,
        { new: true, runValidators: true }
      );
      if (!product) return res.status(404).json({ ok: false, error: 'Product not found.' });
      cache.invalidate('products:');
      cache.invalidate('categories:');
      return res.json({ ok: true, message: 'Product updated successfully', product });
    }

    await memoryStore.init();
    const index = memoryStore.products.findIndex(p => p.id === id);
    if (index === -1) return res.status(404).json({ ok: false, error: 'Product not found.' });

    memoryStore.products[index] = { ...memoryStore.products[index], ...updateData, updatedAt: new Date() };
    return res.json({ ok: true, message: 'Product updated successfully', product: memoryStore.products[index] });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message || 'Failed to update product.' });
  }
});

// DELETE /api/products/:id
router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    if (mongoose.connection.readyState === 1) {
      const product = await Product.findOneAndDelete({
        $or: [{ id }, { _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }]
      });
      if (!product) return res.status(404).json({ ok: false, error: 'Product not found.' });
      await Review.deleteMany({ $or: [{ productId: product.id }, { productSlug: product.slug }] });
      cache.invalidate('products:');
      cache.invalidate('categories:');
      return res.json({ ok: true, message: 'Product deleted successfully.' });
    }

    await memoryStore.init();
    const index = memoryStore.products.findIndex(p => p.id === id);
    if (index === -1) return res.status(404).json({ ok: false, error: 'Product not found.' });

    const deleted = memoryStore.products.splice(index, 1)[0];
    memoryStore.reviews = memoryStore.reviews.filter(r => r.productId !== deleted.id && r.productSlug !== deleted.slug);

    return res.json({ ok: true, message: 'Product deleted successfully.' });
  } catch (err) {
    return res.status(500).json({ ok: false, error: 'Failed to delete product.' });
  }
});

// PATCH /api/products/:id/publish
router.patch('/:id/publish', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    if (mongoose.connection.readyState === 1) {
      const product = await Product.findOne({ $or: [{ id }, { _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }] });
      if (!product) return res.status(404).json({ ok: false, error: 'Product not found.' });
      product.isPublished = !product.isPublished;
      await product.save();
      cache.invalidate('products:');
      cache.invalidate('categories:');
      return res.json({ ok: true, isPublished: product.isPublished });
    }

    await memoryStore.init();
    const product = memoryStore.products.find(p => p.id === id);
    if (!product) return res.status(404).json({ ok: false, error: 'Product not found.' });
    product.isPublished = !product.isPublished;
    return res.json({ ok: true, isPublished: product.isPublished });
  } catch (err) {
    return res.status(500).json({ ok: false, error: 'Failed to update publish state.' });
  }
});

// PATCH /api/products/:id/stock
router.patch('/:id/stock', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { stock } = req.body;
    if (stock === undefined || isNaN(Number(stock)) || Number(stock) < 0) {
      return res.status(400).json({ ok: false, error: 'Valid stock number is required.' });
    }

    if (mongoose.connection.readyState === 1) {
      const product = await Product.findOneAndUpdate(
        { $or: [{ id }, { _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }] },
        { stock: Number(stock) },
        { new: true }
      );
      if (!product) return res.status(404).json({ ok: false, error: 'Product not found.' });
      cache.invalidate('products:');
      return res.json({ ok: true, stock: product.stock });
    }

    await memoryStore.init();
    const product = memoryStore.products.find(p => p.id === id);
    if (!product) return res.status(404).json({ ok: false, error: 'Product not found.' });
    product.stock = Number(stock);
    return res.json({ ok: true, stock: product.stock });
  } catch (err) {
    return res.status(500).json({ ok: false, error: 'Failed to update stock.' });
  }
});

module.exports = router;

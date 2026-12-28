import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Order from '@/lib/models/Order';
import Product from '@/lib/models/Product';
import Setting from '@/lib/models/Setting';
import { getAdminFromRequest } from '@/lib/auth';
import { buildWhatsAppMessage, sanitizeStr } from '@/lib/helpers';

async function generateOrderId() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const prefix = `ORD-${y}${m}${d}-`;
  const count = await Order.countDocuments({ orderId: new RegExp(`^${prefix}`) });
  return `${prefix}${String(count + 1).padStart(4, '0')}`;
}

// GET /api/orders (STRICTLY ADMIN ONLY — protects customer PII)
export async function GET(request) {
  const decoded = await getAdminFromRequest(request);
  if (!decoded) {
    return NextResponse.json({ ok: false, error: 'Forbidden: Admin access required.' }, { status: 403 });
  }

  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const search = searchParams.get('search');

    const query = {};
    if (status && status !== 'All') query.orderStatus = status;
    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      query.$or = [
        { orderId: regex },
        { customerName: regex },
        { customerPhone: regex },
        { customerCity: regex },
        { productName: regex },
      ];
    }

    const orders = await Order.find(query).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ ok: true, count: orders.length, orders });
  } catch (err) {
    return NextResponse.json({ ok: false, error: 'Failed to load orders.' }, { status: 500 });
  }
}

// POST /api/orders (Server-side Price, Variant & Stock Verification — Single Order for Multi-Item Bag)
export async function POST(request) {
  const decremented = [];
  try {
    const body = await request.json().catch(() => ({}));
    const {
      items: rawItems,
      productId,
      quantity,
      variationName,
      paymentMethod: rawPaymentMethod,
      customerName,
      customerPhone,
      customerEmail,
      customerAddress,
      customerCity,
      customerNotes,
      utm: rawUtm,
    } = body;

    const requestedItems = Array.isArray(rawItems) && rawItems.length > 0
      ? rawItems
      : (productId ? [{ productId, quantity, variationName }] : []);

    if (requestedItems.length === 0 || requestedItems.length > 50) {
      return NextResponse.json({ ok: false, error: 'Order must contain at least 1 item.' }, { status: 400 });
    }

    for (const it of requestedItems) {
      const q = parseInt(it.quantity, 10);
      if (!it.productId || isNaN(q) || q < 1 || q > 99) {
        return NextResponse.json({ ok: false, error: 'Each item must have a valid productId and quantity (1–99).' }, { status: 400 });
      }
    }

    const cleanName = sanitizeStr(customerName, 120);
    const cleanPhone = sanitizeStr(customerPhone, 30);
    const cleanAddress = sanitizeStr(customerAddress, 400);
    const cleanCity = sanitizeStr(customerCity, 80);

    if (cleanName.length < 2 || !/^(\+?92|0)?3\d{2}[- ]?\d{7}$/.test(cleanPhone.replace(/[\s-]/g, '')) || cleanAddress.length < 6 || cleanCity.length < 2) {
      return NextResponse.json({ ok: false, error: 'Please provide valid name, Pakistani mobile number (03XXXXXXXXX), address, and city.' }, { status: 400 });
    }

    await connectDB();
    const settings = await Setting.findOne({ key: 'main_settings' }).lean();
    const paymentMethod = rawPaymentMethod === 'cod' ? 'cod' : 'advance';
    if (paymentMethod === 'cod' && settings?.codEnabled === false) {
      return NextResponse.json({ ok: false, error: 'Cash on Delivery is currently disabled.' }, { status: 400 });
    }

    const orderItems = [];
    let subtotal = 0;
    let totalUnits = 0;

    for (const it of requestedItems) {
      const qty = parseInt(it.quantity, 10);
      const product = await Product.findOne({
        $or: [{ id: it.productId }, { slug: it.productId }],
        isPublished: true,
      }).lean();

      if (!product) {
        throw { status: 404, message: 'One or more products were not found or are unavailable.' };
      }

      let effectivePrice = Number(product.price);
      let cleanVarName = '';
      let cleanVarImg = '';
      const hasVars = Array.isArray(product.variations) && product.variations.length > 0;

      if (hasVars) {
        const matchedVar = it.variationName
          ? product.variations.find((v) => v.name.toLowerCase() === String(it.variationName).trim().toLowerCase())
          : null;
        if (!matchedVar) {
          throw { status: 400, message: `Please select an option for ${product.name}.` };
        }
        cleanVarName = matchedVar.name;
        cleanVarImg = matchedVar.image || '';
        if (matchedVar.price !== null && matchedVar.price !== undefined) {
          effectivePrice = Number(matchedVar.price);
        }
      }

      const stockUpdated = await Product.findOneAndUpdate(
        { id: product.id, stock: { $gte: qty } },
        { $inc: { stock: -qty } },
        { new: true }
      ).lean();

      if (!stockUpdated) {
        throw { status: 400, message: `Insufficient stock for ${product.name}.` };
      }
      decremented.push({ id: product.id, qty });

      const itemTotal = effectivePrice * qty;
      subtotal += itemTotal;
      totalUnits += qty;
      orderItems.push({
        productId: product.id,
        productSlug: product.slug,
        productName: cleanVarName ? `${product.name} (${cleanVarName})` : product.name,
        productPrice: effectivePrice,
        quantity: qty,
        productTotal: itemTotal,
        selectedVariation: { name: cleanVarName, price: effectivePrice, image: cleanVarImg },
      });
    }

    const shipping = settings?.shippingRate !== undefined ? Number(settings.shippingRate) : 250;
    const codFeePercent = settings?.codFeePercent !== undefined ? Number(settings.codFeePercent) : 6;
    const codFee = paymentMethod === 'cod' ? Math.round(subtotal * (codFeePercent / 100)) : 0;
    const grandTotal = subtotal + shipping + codFee;
    const orderId = await generateOrderId();

    const summaryName = orderItems.length === 1
      ? orderItems[0].productName
      : `${orderItems[0].productName} (+${orderItems.length - 1} more)`;

    const whatsappIntl = process.env.WHATSAPP_INTL || settings?.whatsappIntl || '923089134302';
    const orderData = {
      orderId,
      items: orderItems,
      productId: orderItems[0].productId,
      productSlug: orderItems[0].productSlug,
      productName: summaryName,
      productPrice: orderItems[0].productPrice,
      quantity: totalUnits,
      productTotal: subtotal,
      shipping,
      paymentMethod,
      codFee,
      grandTotal,
      selectedVariation: orderItems[0].selectedVariation,
      customerName: cleanName,
      customerPhone: cleanPhone,
      customerEmail: sanitizeStr(customerEmail, 120),
      customerAddress: cleanAddress,
      customerCity: cleanCity,
      customerNotes: sanitizeStr(customerNotes, 300),
      orderStatus: 'Pending',
      ...(rawUtm && typeof rawUtm === 'object' ? {
        utm: {
          utm_source: sanitizeStr(rawUtm.utm_source, 120),
          utm_medium: sanitizeStr(rawUtm.utm_medium, 120),
          utm_campaign: sanitizeStr(rawUtm.utm_campaign, 120),
          utm_term: sanitizeStr(rawUtm.utm_term, 120),
          utm_content: sanitizeStr(rawUtm.utm_content, 120),
          landingPath: sanitizeStr(rawUtm.landingPath, 240),
          referrer: sanitizeStr(rawUtm.referrer, 240),
        },
      } : {}),
    };

    const whatsappMessage = buildWhatsAppMessage(orderData);
    orderData.whatsappMessage = whatsappMessage;

    const order = await Order.create(orderData);
    const whatsappUrl = `https://wa.me/${whatsappIntl}?text=${encodeURIComponent(whatsappMessage)}`;

    return NextResponse.json(
      { ok: true, orderId, order, whatsappMessage, whatsappUrl },
      { status: 201 }
    );
  } catch (err) {
    // Rollback any decremented stock if order creation failed mid-way
    for (const d of decremented) {
      await Product.updateOne({ id: d.id }, { $inc: { stock: d.qty } }).catch(() => {});
    }
    if (err && err.status) {
      return NextResponse.json({ ok: false, error: err.message }, { status: err.status });
    }
    console.error('POST /api/orders error:', err);
    return NextResponse.json({ ok: false, error: 'Failed to place order.' }, { status: 500 });
  }
}


export function formatPKR(n) {
  return 'Rs. ' + Number(n || 0).toLocaleString('en-US');
}

export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-');
}

export function sanitizeStr(val, maxLen = 500) {
  return String(val || '')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLen);
}

export function buildWhatsAppMessage(order) {
  const isCod = order.paymentMethod === 'cod';
  const itemsList = Array.isArray(order.items) && order.items.length > 0
    ? order.items
    : [{
      productName: order.productName,
      quantity: order.quantity,
      productTotal: order.productTotal,
    }];

  const itemLines = itemsList.map(
    (it) => `• ${it.quantity}x ${it.productName} — ${formatPKR(it.productTotal)}`
  );

  const lines = [
    isCod ? '*NEW CASH ON DELIVERY ORDER*' : '*NEW ADVANCE PAYMENT ORDER*',
    `*Order ID:* ${order.orderId}`,
    '',
    '*ITEMS:*',
    ...itemLines,
    '',
    `*Subtotal:* ${formatPKR(order.productTotal)}`,
    `*Flat Shipping:* ${formatPKR(order.shipping)}`,
    isCod && Number(order.codFee) > 0 ? `*COD Fee (6%):* ${formatPKR(order.codFee)}` : null,
    `*Grand Total:* ${formatPKR(order.grandTotal)}`,
    isCod
      ? '*Payment Method:* Cash on Delivery (COD)'
      : '*Payment Method:* Advance Payment (JazzCash / Easypaisa / Bank)',
    '',
    '*CUSTOMER DETAILS:*',
    `*Name:* ${order.customerName}`,
    `*WhatsApp:* ${order.customerPhone}`,
    order.customerEmail ? `*Email:* ${order.customerEmail}` : null,
    `*Address:* ${order.customerAddress}`,
    `*City:* ${order.customerCity}`,
    order.customerNotes ? `*Notes:* ${order.customerNotes}` : null,
    '',
    '_Sent via QARVAN Web Checkout_'
  ].filter(Boolean);
  return lines.join('\n');
}

export function optimizeImageUrl(url, width = null) {
  if (!url || typeof url !== 'string') return url;
  if (!url.includes('res.cloudinary.com') || !url.includes('/upload/')) return url;
  // Skip if already transformed (e.g. f_auto or q_auto already present)
  if (/\/upload\/[^/]*(f_auto|q_auto|w_\d+)/.test(url)) return url;
  const transforms = width ? `f_auto,q_auto,w_${Math.round(width)},c_limit` : 'f_auto,q_auto';
  return url.replace('/upload/', `/upload/${transforms}/`);
}


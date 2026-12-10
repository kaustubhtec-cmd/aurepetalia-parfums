import nodemailer from 'nodemailer';

const OWNER_EMAIL = process.env.ORDER_NOTIFY_EMAIL || 'kaustubh.tec@gmail.com';

function createTransporter() {
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  if (!user || !pass) return null;

  if (process.env.SMTP_HOST?.trim()) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST.trim(),
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: { user, pass }
    });
  }

  return nodemailer.createTransport({
    service: 'gmail',
    auth: { user, pass }
  });
}

function formatINR(amount) {
  return `₹${Number(amount || 0).toLocaleString('en-IN')}`;
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildItemsRows(items = []) {
  return items
    .map(
      (it) => `
      <tr>
        <td style="padding:10px 12px;border-bottom:1px solid #EAD0C8;font-family:Georgia,serif;color:#34201D;">
          <strong>${escapeHtml(it.productName || it.product_name)}</strong>
          <div style="font-size:12px;color:#6A5551;">Bottle Size: ${it.sizeMl || it.size_ml}ml</div>
        </td>
        <td style="padding:10px 12px;border-bottom:1px solid #EAD0C8;text-align:center;">${it.quantity}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #EAD0C8;text-align:right;">${formatINR(it.price)}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #EAD0C8;text-align:right;font-weight:600;">${formatINR(it.price * it.quantity)}</td>
      </tr>`
    )
    .join('');
}

export async function sendOrderNotificationEmail(order) {
  const transporter = createTransporter();
  const addr = order.shippingAddress || {};
  const itemsRows = buildItemsRows(order.items);
  const istTime = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

  // 1) Owner Dispatch & Packing Slip Email -> kaustubh.tec@gmail.com
  const ownerHtml = `
  <div style="background:#FFF9F3;padding:28px 16px;font-family:Arial,sans-serif;color:#34201D;">
    <div style="max-width:650px;margin:0 auto;background:#FFFFFF;border:1px solid #DFC397;">
      <div style="background:#4A091D;color:#FFF9F3;padding:24px 28px;text-align:center;">
        <div style="font-family:Georgia,serif;font-size:26px;letter-spacing:3px;">AUREPETALIA</div>
        <div style="font-size:10px;letter-spacing:5px;color:#DFC397;margin-top:4px;">NEW ORDER TO PACK &amp; DELIVER</div>
      </div>

      <div style="padding:28px;">
        <div style="background:#F7EBE6;padding:18px 20px;border:1px dashed #4A091D;margin-bottom:22px;">
          <div style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#4A091D;font-weight:700;margin-bottom:8px;">
            SHIPPING LABEL / DELIVERY DETAILS
          </div>
          <div style="font-size:16px;font-weight:700;color:#34201D;">${escapeHtml(order.customerName)}</div>
          <div style="font-size:14px;margin-top:4px;line-height:1.6;">
            ${escapeHtml(addr.line1 || '')}<br/>
            ${escapeHtml(addr.city || '')}, ${escapeHtml(addr.state || '')} — <strong>PIN: ${escapeHtml(addr.pincode || '')}</strong><br/>
            <strong>Phone:</strong> ${escapeHtml(order.customerPhone)}<br/>
            <strong>Customer Email:</strong> ${escapeHtml(order.customerEmail)}
          </div>
          <div style="margin-top:10px;padding-top:8px;border-top:1px solid #EAD0C8;font-size:13px;">
            <strong>Order #:</strong> ${escapeHtml(order.orderNumber)} &nbsp;|&nbsp;
            <strong>Payment:</strong> ${escapeHtml(order.paymentMethod)} (${escapeHtml(order.paymentStatus)}) &nbsp;|&nbsp;
            <strong>Amount:</strong> <span style="color:#4A091D;font-weight:700;">${formatINR(order.total)}</span>
          </div>
          ${order.giftNote ? `<div style="margin-top:8px;font-size:13px;font-style:italic;color:#4A091D;"><strong>Gift Card Note:</strong> "${escapeHtml(order.giftNote)}"</div>` : ''}
        </div>

        <h3 style="font-family:Georgia,serif;color:#4A091D;border-bottom:1px solid #EAD0C8;padding-bottom:6px;margin:0 0 12px;">
          Perfumes to Pack (${(order.items || []).reduce((s, i) => s + i.quantity, 0)} items)
        </h3>
        <table style="width:100%;font-size:14px;border-collapse:collapse;margin-bottom:20px;">
          <thead>
            <tr style="background:#FFF9F3;color:#6A5551;font-size:12px;text-transform:uppercase;">
              <th style="padding:8px 12px;text-align:left;">Fragrance &amp; Size</th>
              <th style="padding:8px 12px;text-align:center;">Qty</th>
              <th style="padding:8px 12px;text-align:right;">Price</th>
              <th style="padding:8px 12px;text-align:right;">Total</th>
            </tr>
          </thead>
          <tbody>${itemsRows}</tbody>
        </table>

        <div style="text-align:right;font-size:14px;line-height:1.8;">
          <div>Subtotal: <strong>${formatINR(order.subtotal)}</strong></div>
          ${order.discount > 0 ? `<div style="color:#4A091D;">Coupon (${escapeHtml(order.couponCode || 'DISCOUNT')}): <strong>-${formatINR(order.discount)}</strong></div>` : ''}
          <div>Shipping: <strong>${order.shipping === 0 ? 'Complimentary' : formatINR(order.shipping)}</strong></div>
          <div style="font-size:18px;color:#4A091D;margin-top:6px;padding-top:8px;border-top:1px solid #EAD0C8;">
            Total ${order.paymentMethod === 'COD' ? 'to Collect on Delivery' : 'Paid'}: <strong>${formatINR(order.total)}</strong>
          </div>
        </div>

        <p style="margin-top:22px;font-size:12px;color:#6A5551;">
          Placed on ${istTime} IST. Reply directly to this email to contact the customer at <strong>${escapeHtml(order.customerEmail)}</strong>.
        </p>
      </div>
    </div>
  </div>`;

  // 2) Customer Confirmation Email -> customer's filled email
  const customerHtml = `
  <div style="background:#FFF9F3;padding:28px 16px;font-family:Arial,sans-serif;color:#34201D;">
    <div style="max-width:620px;margin:0 auto;background:#FFFFFF;border:1px solid #DFC397;">
      <div style="background:#4A091D;color:#FFF9F3;padding:24px 28px;text-align:center;">
        <div style="font-family:Georgia,serif;font-size:26px;letter-spacing:3px;">AUREPETALIA</div>
        <div style="font-size:10px;letter-spacing:5px;color:#DFC397;margin-top:4px;">WHERE FLOWERS BECOME FOREVER</div>
      </div>
      <div style="padding:28px;">
        <h2 style="font-family:Georgia,serif;color:#4A091D;margin:0 0 10px;">Thank You for Your Order, ${escapeHtml(order.customerName)}</h2>
        <p style="font-size:14px;color:#6A5551;line-height:1.7;">
          Your Aurepetalia Parfums order <strong>${escapeHtml(order.orderNumber)}</strong> has been confirmed and is being carefully hand-packed with your complimentary perfume sample and luxury gift wrapping.
        </p>
        <table style="width:100%;font-size:14px;border-collapse:collapse;margin:18px 0;">
          <tbody>${itemsRows}</tbody>
        </table>
        <div style="text-align:right;font-size:16px;color:#4A091D;font-weight:700;padding-top:10px;border-top:1px solid #EAD0C8;">
          Order Total: ${formatINR(order.total)}
        </div>
        <div style="margin-top:18px;padding:14px 16px;background:#F7EBE6;font-size:13px;">
          <strong>Shipping To:</strong> ${escapeHtml(addr.line1 || '')}, ${escapeHtml(addr.city || '')}, ${escapeHtml(addr.state || '')} — ${escapeHtml(addr.pincode || '')}
        </div>
      </div>
    </div>
  </div>`;

  if (!transporter) {
    // Zero-password fallback: send directly via FormSubmit AJAX relay to kaustubh.tec@gmail.com
    try {
      const itemsSummary = (order.items || [])
        .map(
          (it) =>
            `${it.productName || it.product_name} (${it.sizeMl || it.size_ml}ml x ${it.quantity}) = ${formatINR(
              it.price * it.quantity
            )}`
        )
        .join(' | ');

      const formPayload = {
        _subject: `New Perfume Order ${order.orderNumber} — ${order.customerName} (${formatINR(order.total)})`,
        _replyto: order.customerEmail,
        _template: 'table',
        _captcha: 'false',
        'Order Number': order.orderNumber,
        'Order Date (IST)': istTime,
        'Customer Name': order.customerName,
        'Customer Email': order.customerEmail,
        'Customer Phone': order.customerPhone,
        'Shipping Address': `${addr.line1 || ''}, ${addr.city || ''}, ${addr.state || ''} - PIN: ${addr.pincode || ''}`,
        'Perfumes to Pack': itemsSummary,
        'Payment Method': `${order.paymentMethod} (${order.paymentStatus})`,
        Subtotal: formatINR(order.subtotal),
        Discount: order.discount > 0 ? `-${formatINR(order.discount)} (${order.couponCode})` : 'None',
        Shipping: order.shipping === 0 ? 'Complimentary' : formatINR(order.shipping),
        'Grand Total': formatINR(order.total),
        'Gift Card Note': order.giftNote || 'None'
      };

      const fsRes = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(OWNER_EMAIL)}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Origin: 'https://aurepetalia-parfums.vercel.app',
          Referer: 'https://aurepetalia-parfums.vercel.app/checkout'
        },
        body: JSON.stringify(formPayload)
      });

      const fsData = await fsRes.json().catch(() => ({}));
      if (fsRes.ok && fsData.success !== 'false') {
        console.log(`[ORDER EMAIL RELAYED] Order ${order.orderNumber} sent to ${OWNER_EMAIL} via FormSubmit.`);
        return { sent: true, recipient: OWNER_EMAIL, via: 'formsubmit', note: fsData.message || '' };
      }
      console.warn('[ORDER EMAIL RELAY NOTICE]', fsData);
      return { sent: false, recipient: OWNER_EMAIL, reason: fsData.message || 'RELAY_ACTIVATION_NEEDED' };
    } catch (err) {
      console.error(`[ORDER EMAIL ERROR] Relay failed for ${OWNER_EMAIL}:`, err.message);
      return { sent: false, recipient: OWNER_EMAIL, reason: err.message };
    }
  }

  try {
    // Send dispatch email to kaustubh.tec@gmail.com with Reply-To set to customer's email
    const info = await transporter.sendMail({
      from: `"${order.customerName} via Aurepetalia Orders" <${process.env.SMTP_USER.trim()}>`,
      to: OWNER_EMAIL,
      replyTo: order.customerEmail,
      subject: `New Perfume Order ${order.orderNumber} — ${order.customerName} (${formatINR(order.total)})`,
      html: ownerHtml
    });

    // Also send confirmation receipt to customer's filled email
    if (order.customerEmail && order.customerEmail !== OWNER_EMAIL) {
      await transporter
        .sendMail({
          from: `"Aurepetalia Parfums" <${process.env.SMTP_USER.trim()}>`,
          to: order.customerEmail,
          replyTo: OWNER_EMAIL,
          subject: `Order Confirmed: ${order.orderNumber} — Aurepetalia Parfums`,
          html: customerHtml
        })
        .catch((err) => console.warn('Customer receipt email warning:', err.message));
    }

    console.log(`[ORDER EMAIL SENT] Order ${order.orderNumber} dispatched to ${OWNER_EMAIL} (id: ${info.messageId})`);
    return { sent: true, recipient: OWNER_EMAIL, messageId: info.messageId };
  } catch (err) {
    console.error(`[ORDER EMAIL ERROR] Failed to email ${OWNER_EMAIL}:`, err.message);
    return { sent: false, recipient: OWNER_EMAIL, reason: err.message };
  }
}


export async function sendOtpEmail(toEmail, otp, purpose = 'verification') {
  const transporter = createTransporter();
  const title = purpose === 'login' ? 'Sign-In Security Code' : 'Verify Your Email Address';
  const html = `
  <div style="background:#FFF9F3;padding:28px 16px;font-family:Arial,sans-serif;color:#34201D;">
    <div style="max-width:520px;margin:0 auto;background:#FFFFFF;border:1px solid #DFC397;">
      <div style="background:#4A091D;color:#FFF9F3;padding:22px 24px;text-align:center;">
        <div style="font-family:Georgia,serif;font-size:24px;letter-spacing:3px;">AUREPETALIA</div>
        <div style="font-size:10px;letter-spacing:4px;color:#DFC397;margin-top:4px;">PARFUMS · SECURITY VERIFICATION</div>
      </div>
      <div style="padding:28px;text-align:center;">
        <h2 style="font-family:Georgia,serif;color:#4A091D;margin:0 0 10px;">${title}</h2>
        <p style="font-size:14px;color:#6A5551;line-height:1.6;">
          Use the 6-digit verification code below to complete your secure sign-in to Aurepetalia Parfums. This code expires in 10 minutes.
        </p>
        <div style="margin:24px auto;padding:16px 28px;display:inline-block;background:#F7EBE6;border:1px solid #C9A36A;font-size:30px;font-weight:700;letter-spacing:10px;color:#4A091D;">
          ${escapeHtml(otp)}
        </div>
        <p style="font-size:12px;color:#6A5551;">
          If you did not request this code, you can safely ignore this email.
        </p>
      </div>
    </div>
  </div>`;

  if (!transporter) {
    console.warn('[OTP EMAIL] SMTP_USER / SMTP_PASS not configured in environment variables.');
    return { sent: false, reason: 'SMTP_NOT_CONFIGURED' };
  }

  try {
    const info = await transporter.sendMail({
      from: `"Aurepetalia Parfums Security" <${process.env.SMTP_USER.trim()}>`,
      to: toEmail,
      subject: `${otp} — Your Aurepetalia Parfums Verification Code`,
      html
    });
    return { sent: true, messageId: info.messageId };
  } catch (err) {
    console.error('[OTP EMAIL ERROR]', err.message);
    return { sent: false, reason: err.message };
  }
}

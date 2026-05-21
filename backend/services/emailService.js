const nodemailer = require('nodemailer');

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: {
        user: (process.env.EMAIL_USER || '').trim(),
        pass: (process.env.EMAIL_PASS || '').replace(/\s+/g, '')
      }
    });

    this.transporter.on('error', err => {
      console.error('Nodemailer Background Error:', err.message);
    });
  }

  async sendEmailWithFallback(mailOptions) {
    try {
      const info = await this.transporter.sendMail(mailOptions);
      console.log(`Email sent to ${mailOptions.to}`);
      return { success: true, info };
    } catch (mailErr) {
      console.error('Primary Email Service failed:', mailErr.message);
      
      try {
        const testAccount = await nodemailer.createTestAccount();
        const testTransporter = nodemailer.createTransport({
          host: 'smtp.ethereal.email',
          port: 587,
          secure: false,
          auth: {
            user: testAccount.user,
            pass: testAccount.pass
          }
        });

        const info = await testTransporter.sendMail(mailOptions);
        const previewUrl = nodemailer.getTestMessageUrl(info);
        console.log('Preview URL: ' + previewUrl);
        return { success: true, fallback: true, previewUrl };
      } catch (fallbackErr) {
        console.error('Fallback Email Service also failed:', fallbackErr.message);
        return { success: false, error: fallbackErr.message };
      }
    }
  }

  async sendOrderConfirmationEmail(userEmail, order, shopName, userName) {
    if (!userEmail) return;

    let itemsHtml = order.items.map(item => {
      const productName = item.product && item.product.name ? item.product.name : 'Product';
      return `<li>${item.quantity}x ${productName} - ₹${item.price.toFixed(2)}</li>`;
    }).join('');

    const mailOptions = {
      from: process.env.EMAIL_USER || 'noreply@example.com',
      to: userEmail,
      subject: `Order Confirmation - #${order.orderId}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Hi ${userName || 'Customer'},</h2>
          <p>Thank you for your order from <strong>${shopName}</strong>!</p>
          <p>Your order <strong>#${order.orderId}</strong> has been successfully placed.</p>
          
          <div style="background-color: #f9f9f9; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <h3 style="margin-top: 0;">Order Details:</h3>
            <ul style="list-style-type: none; padding-left: 0;">
              ${itemsHtml}
            </ul>
            <hr style="border: 1px solid #eee; margin-top: 15px; margin-bottom: 15px;" />
            <p><strong>Subtotal:</strong> ₹${(order.subtotal || 0).toFixed(2)}</p>
            <p><strong>Discount:</strong> ₹${(order.discount || 0).toFixed(2)}</p>
            <p style="font-size: 1.2em; color: #2ecc71;"><strong>Total:</strong> ₹${(order.total || 0).toFixed(2)}</p>
          </div>

          <h3>Shipping Information:</h3>
          <p><strong>Name:</strong> ${order.shippingInfo?.name || userName || 'N/A'}</p>
          <p><strong>Address:</strong> ${order.shippingInfo?.address || 'N/A'}</p>
          <p><strong>Phone:</strong> ${order.shippingInfo?.phone || 'N/A'}</p>

          <p style="color: #666; font-size: 0.9em; margin-top: 30px;">
            We'll notify you when your order status updates. Thank you for shopping with us!
          </p>
        </div>
      `
    };

    return await this.sendEmailWithFallback(mailOptions);
  }

  async sendOrderStatusUpdateEmail(userEmail, order, status, userName) {
    if (!userEmail) return;

    let statusMessages = {
      'PENDING': 'is pending confirmation.',
      'ACCEPTED': 'has been accepted by the shop.',
      'PROCESSING': 'is now being prepared.',
      'READY': 'is ready for pickup/delivery.',
      'DELIVERED': 'has been delivered successfully.',
      'CANCELLED': 'has been cancelled.'
    };

    const statusMessage = statusMessages[status] || `status updated to ${status}.`;

    const mailOptions = {
      from: process.env.EMAIL_USER || 'noreply@example.com',
      to: userEmail,
      subject: `Order Update - #${order.orderId}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Hi ${userName || 'Customer'},</h2>
          <p>This is an update regarding your order <strong>#${order.orderId}</strong>.</p>
          
          <div style="background-color: #e8f4fd; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <p style="font-size: 1.1em; color: #0984e3; margin: 0;">
              <strong>Status Update:</strong> Your order ${statusMessage}
            </p>
          </div>

          <p>You can check more details in your account dashboard.</p>
          <p style="color: #666; font-size: 0.9em; margin-top: 30px;">
            Thank you for shopping with us!
          </p>
        </div>
      `
    };

    return await this.sendEmailWithFallback(mailOptions);
  }

  async sendOrderTrackingEmail(userEmail, order, trackingNumber, courierPartner, userName) {
    if (!userEmail) return;

    const mailOptions = {
      from: process.env.EMAIL_USER || 'noreply@example.com',
      to: userEmail,
      subject: `Order Tracking Information - #${order.orderId}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Hi ${userName || 'Customer'},</h2>
          <p>Great news! Your order <strong>#${order.orderId}</strong> has been shipped and is on its way.</p>
          
          <div style="background-color: #f9f9f9; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <h3 style="margin-top: 0;">Tracking Details:</h3>
            <p><strong>Courier Partner:</strong> ${courierPartner}</p>
            <p style="font-size: 1.1em;"><strong>Tracking Number:</strong> <span style="color: #0984e3; font-weight: bold;">${trackingNumber}</span></p>
          </div>

          <p>You can use this tracking number on the courier partner's website to check the real-time status of your delivery.</p>
          <p style="color: #666; font-size: 0.9em; margin-top: 30px;">
            Thank you for shopping with us!
          </p>
        </div>
      `
    };

    return await this.sendEmailWithFallback(mailOptions);
  }

  async sendPaymentSuccessEmail(userEmail, order, shopName, userName) {
    if (!userEmail) return;

    let itemsHtml = order.items.map(item => {
      const productName = item.product && item.product.name ? item.product.name : 'Product';
      return `<li style="padding: 8px 0; border-bottom: 1px solid #e2e8f0; display: flex; justify-content: space-between;">
                <span>${item.quantity}x ${productName}</span>
                <span style="font-weight: 600;">₹${item.price.toFixed(2)}</span>
              </li>`;
    }).join('');

    const mailOptions = {
      from: process.env.EMAIL_USER || 'noreply@example.com',
      to: userEmail,
      subject: `Payment Successful & Order Confirmed - #${order.orderId}`,
      html: `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 12px; overflow: hidden; box-shadow: 0 8px 16px rgba(0,0,0,0.05);">
          <div style="background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%); padding: 35px 20px; text-align: center; color: white;">
            <div style="background: rgba(255,255,255,0.2); width: 60px; height: 60px; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 15px auto;">
              <span style="font-size: 30px;">✅</span>
            </div>
            <h1 style="margin: 0; font-size: 26px; font-weight: 700;">Payment Successful!</h1>
            <p style="margin: 10px 0 0 0; font-size: 16px; opacity: 0.9;">Your order from ${shopName} is confirmed and paid.</p>
          </div>
          
          <div style="padding: 35px 30px;">
            <h2 style="color: #1e293b; margin-top: 0; font-size: 20px;">Hi ${userName || 'Customer'},</h2>
            <p style="color: #475569; line-height: 1.6; font-size: 15px;">We have successfully received your payment of <strong style="color: #0f172a;">₹${(order.total || 0).toFixed(2)}</strong>. Your order is now being processed by the vendor.</p>
            
            <div style="background-color: #f8fafc; padding: 20px; border-radius: 10px; margin: 25px 0; border: 1px solid #e2e8f0;">
              <h3 style="margin-top: 0; color: #0f172a; font-size: 16px; border-bottom: 1px solid #cbd5e1; padding-bottom: 10px;">Order Summary (#${order.orderId})</h3>
              <ul style="list-style-type: none; padding-left: 0; color: #475569; margin: 0;">
                ${itemsHtml}
              </ul>
              <div style="display: flex; justify-content: space-between; font-weight: 700; color: #0f172a; margin-top: 15px; padding-top: 15px; font-size: 18px;">
                <span>Total Paid:</span>
                <span style="color: #10b981;">₹${(order.total || 0).toFixed(2)}</span>
              </div>
            </div>

            <h3 style="color: #1e293b; font-size: 18px; margin-top: 30px;">Next Steps (Tracking System)</h3>
            <div style="border-left: 3px solid #4f46e5; padding-left: 15px; margin-bottom: 20px;">
              <p style="color: #475569; line-height: 1.6; margin: 10px 0;">
                <strong style="color: #0f172a;">1. Processing:</strong> The vendor is currently reviewing and preparing your items.<br>
                <strong style="color: #0f172a;">2. Dispatch:</strong> Once ready, your order will be handed over to our delivery partners.<br>
                <strong style="color: #0f172a;">3. Tracking:</strong> We will send you another email with tracking details as soon as it ships.<br>
              </p>
            </div>
            
            <div style="text-align: center; margin-top: 40px;">
              <a href="http://localhost:5173/my-orders" style="background-color: #4f46e5; color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 16px; display: inline-block; box-shadow: 0 4px 6px rgba(79, 70, 229, 0.25);">Track Your Order in App</a>
            </div>
          </div>
          
          <div style="background-color: #f1f5f9; padding: 25px 20px; text-align: center; color: #64748b; font-size: 13px; border-top: 1px solid #e2e8f0;">
            <p style="margin: 0;">If you have any questions, simply reply to this email or contact support.</p>
            <p style="margin: 10px 0 0 0;">&copy; ${new Date().getFullYear()} Multi-Vendor Marketplace. All rights reserved.</p>
          </div>
        </div>
      `
    };

    return await this.sendEmailWithFallback(mailOptions);
  }
}

module.exports = new EmailService();

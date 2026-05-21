const twilio = require('twilio');

class SMSService {
  constructor() {
    this.client = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );
    this.fromNumber = process.env.TWILIO_PHONE_NUMBER;
    this.verifyServiceId = process.env.TWILIO_VERIFY_SERVICE_ID;
  }

  async sendSMS(to, message) {
    try {
      const result = await this.client.messages.create({
        body: message,
        from: this.fromNumber,
        to: to
      });
      
      console.log('SMS sent successfully:', result.sid);
      return { success: true, messageId: result.sid };
    } catch (error) {
      console.error('SMS sending failed:', error);
      return { success: false, error: error.message };
    }
  }

  // Order status notifications
  async sendOrderStatusUpdate(phoneNumber, orderId, status) {
    const messages = {
      'PENDING': `Your order #${orderId} has been received and is pending confirmation.`,
      'ACCEPTED': `Your order #${orderId} has been accepted by the vendor!`,
      'PROCESSING': `Your order #${orderId} is being prepared for delivery.`,
      'READY': `Great news! Your order #${orderId} is ready for pickup/delivery.`,
      'DELIVERED': `Your order #${orderId} has been delivered successfully. Enjoy!`,
      'CANCELLED': `Your order #${orderId} has been cancelled. Refund will be processed if applicable.`
    };

    const message = messages[status];
    if (message) {
      return await this.sendSMS(phoneNumber, message);
    }
  }

  // Payment confirmation
  async sendPaymentConfirmation(phoneNumber, orderId, amount) {
    const message = `Payment of ₹${amount} for order #${orderId} has been received successfully. Thank you!`;
    return await this.sendSMS(phoneNumber, message);
  }

  // OTP verification using Twilio Verify
  async sendOTP(phoneNumber) {
    try {
      const result = await this.client.verify.services(this.verifyServiceId)
        .verifications
        .create({
          to: phoneNumber,
          channel: 'sms'
        });
      
      console.log('OTP sent via Twilio Verify:', result.sid);
      return { success: true, messageId: result.sid };
    } catch (error) {
      console.error('Twilio Verify OTP sending failed:', error);
      return { success: false, error: error.message };
    }
  }

  // Verify OTP using Twilio Verify
  async verifyOTP(phoneNumber, otp) {
    try {
      const result = await this.client.verify.services(this.verifyServiceId)
        .verificationChecks
        .create({
          to: phoneNumber,
          code: otp
        });
      
      console.log('OTP verification result:', result.status);
      return { 
        success: result.status === 'approved', 
        status: result.status,
        messageId: result.sid 
      };
    } catch (error) {
      console.error('Twilio Verify OTP verification failed:', error);
      return { success: false, error: error.message };
    }
  }

  // Delivery notification
  async sendDeliveryNotification(phoneNumber, orderId, deliveryTime) {
    const message = `Your order #${orderId} will be delivered by ${deliveryTime}. Please keep your phone ready for delivery agent calls.`;
    return await this.sendSMS(phoneNumber, message);
  }

  // Vendor notification for new order
  async sendVendorOrderNotification(phoneNumber, orderId, customerName) {
    const message = `New order #${orderId} received from ${customerName}. Please check your dashboard to accept and start processing.`;
    return await this.sendSMS(phoneNumber, message);
  }

  // Tracking notification
  async sendOrderTrackingSMS(phoneNumber, orderId, trackingNumber, courierPartner) {
    const message = `Your order #${orderId} has been shipped! Track it via ${courierPartner} using Tracking Number: ${trackingNumber}.`;
    return await this.sendSMS(phoneNumber, message);
  }

  // Welcome message for new users
  async sendWelcomeMessage(phoneNumber, userName) {
    const message = `Welcome to our marketplace, ${userName}! Start shopping from amazing local vendors. Happy shopping!`;
    return await this.sendSMS(phoneNumber, message);
  }
}

module.exports = new SMSService();

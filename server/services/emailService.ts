import * as nodemailer from 'nodemailer';
import { Booking, Property } from '@shared/schema';
import Mailgun from 'mailgun.js';
import FormData from 'form-data';

// Format date helper function (since we can't import from client)
const formatDate = (date: Date): string => {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

// Format price helper function
const formatPrice = (price: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(price);
};

// Email sending methods - choose based on available credentials
enum EmailSender {
  ETHEREAL, // For local development only
  MAILGUN   // For production use
}

/**
 * Determines which email sender to use based on environment variables
 */
const getEmailSender = (): EmailSender => {
  const mailgunApiKey = process.env.MAILGUN_API_KEY;
  const mailgunDomain = process.env.MAILGUN_DOMAIN;
  
  if (mailgunApiKey && mailgunDomain) {
    console.log('Using Mailgun email service');
    return EmailSender.MAILGUN;
  }
  
  console.log('Using Ethereal email service (development)');
  return EmailSender.ETHEREAL;
};

/**
 * Creates a nodemailer transport for development using Ethereal
 * This doesn't actually send emails but provides preview URLs
 */
const createEtherealTransporter = async () => {
  try {
    // For development/testing, use Ethereal which provides preview URLs
    const testAccount = await nodemailer.createTestAccount();
    
    const transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false, // true for 465, false for other ports
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
    
    return { transporter, testAccount };
  } catch (error) {
    console.error('Error creating Ethereal transporter:', error);
    throw error;
  }
};

/**
 * Creates a Mailgun client for production sending
 */
const createMailgunClient = () => {
  try {
    const mailgunConstructor = new Mailgun(FormData);
    const mailgunClient = mailgunConstructor.client({
      username: 'api',
      key: process.env.MAILGUN_API_KEY || ''
    });
    
    return mailgunClient;
  } catch (error) {
    console.error('Error creating Mailgun client:', error);
    throw error;
  }
};

export const sendBookingConfirmation = async (
  booking: Booking, 
  property: Property,
  contactInfo: any
) => {
  try {
    // Calculate nights
    const checkIn = new Date(booking.checkIn);
    const checkOut = new Date(booking.checkOut);
    const nights = Math.floor((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));
    
    // Format dates
    const formattedCheckIn = formatDate(checkIn);
    const formattedCheckOut = formatDate(checkOut);
    
    // Create email content
    const emailSubject = `Booking Confirmation for ${property.title}`;
    const emailText = `
      Dear ${contactInfo.name},
      
      Thank you for booking with Book In Capital! Your reservation has been confirmed.
      
      Booking Details:
      - Property: ${property.title}
      - Location: ${property.location}
      - Check-in: ${formattedCheckIn}
      - Check-out: ${formattedCheckOut}
      - Nights: ${nights}
      - Guests: ${booking.guests}
      - Total Price: ${formatPrice(booking.totalPrice)}
      
      Property Details:
      - Bedrooms: ${property.bedrooms}
      - Bathrooms: ${property.bathrooms}
      - Max Guests: ${property.maxGuests}
      
      Host Information:
      We've notified the property host about your booking. They will contact you with check-in instructions closer to your arrival date.
      
      Need to make changes?
      Visit our website and go to your bookings section to manage this reservation.
      
      We hope you enjoy your stay!
      
      Best regards,
      The Book In Capital Team
    `;
    
    const emailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px;">
        <div style="text-align: center; margin-bottom: 20px;">
          <h1 style="color: #333;">Booking Confirmation</h1>
        </div>
        
        <p style="font-size: 16px; color: #333;">Dear ${contactInfo.name},</p>
        
        <p style="font-size: 16px; color: #333;">Thank you for booking with Book In Capital! Your reservation has been confirmed.</p>
        
        <div style="background-color: #f8f8f8; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <h2 style="color: #333; font-size: 18px; margin-top: 0;">Booking Details</h2>
          <p style="margin: 5px 0;"><strong>Property:</strong> ${property.title}</p>
          <p style="margin: 5px 0;"><strong>Location:</strong> ${property.location}</p>
          <p style="margin: 5px 0;"><strong>Check-in:</strong> ${formattedCheckIn}</p>
          <p style="margin: 5px 0;"><strong>Check-out:</strong> ${formattedCheckOut}</p>
          <p style="margin: 5px 0;"><strong>Nights:</strong> ${nights}</p>
          <p style="margin: 5px 0;"><strong>Guests:</strong> ${booking.guests}</p>
          <p style="margin: 5px 0;"><strong>Total Price:</strong> ${formatPrice(booking.totalPrice)}</p>
        </div>
        
        <div style="background-color: #f8f8f8; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <h2 style="color: #333; font-size: 18px; margin-top: 0;">Property Details</h2>
          <p style="margin: 5px 0;"><strong>Bedrooms:</strong> ${property.bedrooms}</p>
          <p style="margin: 5px 0;"><strong>Bathrooms:</strong> ${property.bathrooms}</p>
          <p style="margin: 5px 0;"><strong>Max Guests:</strong> ${property.maxGuests}</p>
        </div>
        
        <div style="margin: 20px 0;">
          <h2 style="color: #333; font-size: 18px;">Host Information</h2>
          <p style="font-size: 16px; color: #333;">We've notified the property host about your booking. They will contact you with check-in instructions closer to your arrival date.</p>
        </div>
        
        <div style="margin: 20px 0;">
          <h2 style="color: #333; font-size: 18px;">Need to make changes?</h2>
          <p style="font-size: 16px; color: #333;">Visit our website and go to your bookings section to manage this reservation.</p>
        </div>
        
        <p style="font-size: 16px; color: #333;">We hope you enjoy your stay!</p>
        
        <p style="font-size: 16px; color: #333;">Best regards,<br>The Book In Capital Team</p>
        
        <div style="border-top: 1px solid #e0e0e0; margin-top: 20px; padding-top: 20px; text-align: center; color: #888; font-size: 12px;">
          <p>This is an automated email. Please do not reply to this message.</p>
        </div>
      </div>
    `;
    
    // Determine which email service to use
    const emailSender = getEmailSender();
    
    if (emailSender === EmailSender.MAILGUN) {
      // Use Mailgun for production sending
      const mg = createMailgunClient();
      const domain = process.env.MAILGUN_DOMAIN || '';
      
      const result = await mg.messages.create(domain, {
        from: 'Book In Capital <bookings@bookincapital.com>',
        to: contactInfo.email,
        subject: emailSubject,
        text: emailText,
        html: emailHtml
      });
      
      console.log('======================================================');
      console.log('MAILGUN BOOKING CONFIRMATION EMAIL SENT SUCCESSFULLY');
      console.log('MAILGUN ID: %s', result.id);
      console.log('======================================================');
      
      return {
        success: true,
        messageId: result.id,
        service: 'Mailgun'
      };
    } else {
      // Use Ethereal for development (provides preview URL)
      const { transporter, testAccount } = await createEtherealTransporter();
      
      const info = await transporter.sendMail({
        from: '"Book In Capital" <bookings@bookincapital.com>',
        to: contactInfo.email,
        subject: emailSubject,
        text: emailText,
        html: emailHtml
      });
      
      // Create preview URL
      const previewUrl = nodemailer.getTestMessageUrl(info);
      
      console.log('======================================================');
      console.log('ETHEREAL BOOKING CONFIRMATION EMAIL SENT SUCCESSFULLY');
      console.log('EMAIL PREVIEW URL: %s', previewUrl);
      console.log('======================================================');
      
      return {
        success: true,
        messageId: info.messageId,
        previewUrl,
        service: 'Ethereal'
      };
    }
  } catch (error) {
    console.error('Error sending booking confirmation email:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
};

// For future use if you want to send welcome emails, password reset, etc.
/**
 * Send notification to admin when a new booking is made
 */
export const sendAdminBookingNotification = async (
  booking: Booking, 
  property: Property,
  contactInfo: any,
  adminEmail: string = 'admin@bookincapital.com' // Default admin email
) => {
  try {
    // Calculate nights
    const checkIn = new Date(booking.checkIn);
    const checkOut = new Date(booking.checkOut);
    const nights = Math.floor((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));
    
    // Format dates
    const formattedCheckIn = formatDate(checkIn);
    const formattedCheckOut = formatDate(checkOut);
    
    // Create email content
    const emailSubject = `[ADMIN] New Booking Alert - ${property.title}`;
    const emailText = `
      ADMIN NOTIFICATION - NEW BOOKING ALERT
      
      A new booking has been made on your platform!
      
      Booking ID: ${booking.id}
      
      Property Details:
      - Property: ${property.title}
      - Location: ${property.location}
      
      Booking Details:
      - Check-in: ${formattedCheckIn}
      - Check-out: ${formattedCheckOut}
      - Nights: ${nights}
      - Guests: ${booking.guests}
      - Total Price: ${formatPrice(booking.totalPrice)}
      - Status: ${booking.status}
      
      Guest Information:
      - Name: ${contactInfo.name}
      - Email: ${contactInfo.email}
      - Phone: ${contactInfo.phone}
      - Country: ${contactInfo.country}
      ${contactInfo.specialRequests ? `- Special Requests: ${contactInfo.specialRequests}` : ''}
      
      View this booking in the admin dashboard for more details.
    `;
    
    const emailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px;">
        <div style="text-align: center; margin-bottom: 20px; background-color: #333; padding: 15px; border-radius: 5px;">
          <h1 style="color: #fff; margin: 0;">ADMIN NOTIFICATION</h1>
          <h2 style="color: #fff; margin: 5px 0 0 0;">New Booking Alert</h2>
        </div>
        
        <p style="font-size: 16px; color: #333;">A new booking has been made on your platform!</p>
        
        <p style="font-size: 16px; color: #333;"><strong>Booking ID:</strong> ${booking.id}</p>
        
        <div style="background-color: #f8f8f8; padding: 15px; border-radius: 5px; margin: 20px 0; border-left: 4px solid #333;">
          <h2 style="color: #333; font-size: 18px; margin-top: 0;">Property Details</h2>
          <p style="margin: 5px 0;"><strong>Property:</strong> ${property.title}</p>
          <p style="margin: 5px 0;"><strong>Location:</strong> ${property.location}</p>
        </div>
        
        <div style="background-color: #f8f8f8; padding: 15px; border-radius: 5px; margin: 20px 0; border-left: 4px solid #007bff;">
          <h2 style="color: #333; font-size: 18px; margin-top: 0;">Booking Details</h2>
          <p style="margin: 5px 0;"><strong>Check-in:</strong> ${formattedCheckIn}</p>
          <p style="margin: 5px 0;"><strong>Check-out:</strong> ${formattedCheckOut}</p>
          <p style="margin: 5px 0;"><strong>Nights:</strong> ${nights}</p>
          <p style="margin: 5px 0;"><strong>Guests:</strong> ${booking.guests}</p>
          <p style="margin: 5px 0;"><strong>Total Price:</strong> ${formatPrice(booking.totalPrice)}</p>
          <p style="margin: 5px 0;"><strong>Status:</strong> <span style="text-transform: capitalize; ${booking.status === 'pending' ? 'color: #f39c12;' : booking.status === 'confirmed' ? 'color: #27ae60;' : 'color: #e74c3c;'}">${booking.status}</span></p>
        </div>
        
        <div style="background-color: #f8f8f8; padding: 15px; border-radius: 5px; margin: 20px 0; border-left: 4px solid #e74c3c;">
          <h2 style="color: #333; font-size: 18px; margin-top: 0;">Guest Information</h2>
          <p style="margin: 5px 0;"><strong>Name:</strong> ${contactInfo.name}</p>
          <p style="margin: 5px 0;"><strong>Email:</strong> ${contactInfo.email}</p>
          <p style="margin: 5px 0;"><strong>Phone:</strong> ${contactInfo.phone}</p>
          <p style="margin: 5px 0;"><strong>Country:</strong> ${contactInfo.country}</p>
          ${contactInfo.specialRequests ? `<p style="margin: 5px 0;"><strong>Special Requests:</strong> ${contactInfo.specialRequests}</p>` : ''}
        </div>
        
        <p style="font-size: 16px; color: #333; text-align: center; margin-top: 30px;">
          <a href="/admin/bookings" style="display: inline-block; background-color: #333; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; font-weight: bold;">View in Admin Dashboard</a>
        </p>
        
        <div style="border-top: 1px solid #e0e0e0; margin-top: 20px; padding-top: 20px; text-align: center; color: #888; font-size: 12px;">
          <p>This is an automated notification. Please do not reply to this message.</p>
        </div>
      </div>
    `;
    
    // Determine which email service to use
    const emailSender = getEmailSender();
    
    if (emailSender === EmailSender.MAILGUN) {
      // Use Mailgun for production sending
      const mg = createMailgunClient();
      const domain = process.env.MAILGUN_DOMAIN || '';
      
      const result = await mg.messages.create(domain, {
        from: 'Book In Capital <notifications@bookincapital.com>',
        to: adminEmail,
        subject: emailSubject,
        text: emailText,
        html: emailHtml
      });
      
      console.log('======================================================');
      console.log('MAILGUN ADMIN NOTIFICATION EMAIL SENT SUCCESSFULLY');
      console.log('MAILGUN ID: %s', result.id);
      console.log('======================================================');
      
      return {
        success: true,
        messageId: result.id,
        service: 'Mailgun'
      };
    } else {
      // Use Ethereal for development (provides preview URL)
      const { transporter, testAccount } = await createEtherealTransporter();
      
      const info = await transporter.sendMail({
        from: '"Book In Capital" <notifications@bookincapital.com>',
        to: adminEmail,
        subject: emailSubject,
        text: emailText,
        html: emailHtml
      });
      
      const previewUrl = nodemailer.getTestMessageUrl(info);
      
      console.log('======================================================');
      console.log('ETHEREAL ADMIN NOTIFICATION EMAIL SENT SUCCESSFULLY');
      console.log('EMAIL PREVIEW URL: %s', previewUrl);
      console.log('======================================================');
      
      return {
        success: true,
        messageId: info.messageId,
        previewUrl,
        service: 'Ethereal'
      };
    }
  } catch (error) {
    console.error('Error sending admin notification email:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
};

export const sendWelcomeEmail = async (email: string, name: string) => {
  try {
    // Create email content
    const emailSubject = 'Welcome to Book In Capital';
    const emailText = `
      Dear ${name},
      
      Welcome to Book In Capital! We're excited to have you join our community.
      
      With Book In Capital, you can:
      - Browse thousands of unique properties
      - Book your dream getaway with ease
      - Manage all your bookings in one place
      
      If you have any questions, feel free to reach out to our support team.
      
      Best regards,
      The Book In Capital Team
    `;
    
    const emailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px;">
        <div style="text-align: center; margin-bottom: 20px;">
          <h1 style="color: #333;">Welcome to Book In Capital!</h1>
        </div>
        
        <p style="font-size: 16px; color: #333;">Dear ${name},</p>
        
        <p style="font-size: 16px; color: #333;">We're excited to have you join our community.</p>
        
        <div style="background-color: #f8f8f8; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <h2 style="color: #333; font-size: 18px; margin-top: 0;">With Book In Capital, you can:</h2>
          <ul>
            <li style="margin: 5px 0;">Browse thousands of unique properties</li>
            <li style="margin: 5px 0;">Book your dream getaway with ease</li>
            <li style="margin: 5px 0;">Manage all your bookings in one place</li>
          </ul>
        </div>
        
        <p style="font-size: 16px; color: #333;">If you have any questions, feel free to reach out to our support team.</p>
        
        <p style="font-size: 16px; color: #333;">Best regards,<br>The Book In Capital Team</p>
        
        <div style="border-top: 1px solid #e0e0e0; margin-top: 20px; padding-top: 20px; text-align: center; color: #888; font-size: 12px;">
          <p>This is an automated email. Please do not reply to this message.</p>
        </div>
      </div>
    `;
    
    // Determine which email service to use
    const emailSender = getEmailSender();
    
    if (emailSender === EmailSender.MAILGUN) {
      // Use Mailgun for production sending
      const mg = createMailgunClient();
      const domain = process.env.MAILGUN_DOMAIN || '';
      
      const result = await mg.messages.create(domain, {
        from: 'Book In Capital <welcome@bookincapital.com>',
        to: email,
        subject: emailSubject,
        text: emailText,
        html: emailHtml
      });
      
      console.log('======================================================');
      console.log('MAILGUN WELCOME EMAIL SENT SUCCESSFULLY');
      console.log('MAILGUN ID: %s', result.id);
      console.log('======================================================');
      
      return {
        success: true,
        messageId: result.id,
        service: 'Mailgun'
      };
    } else {
      // Use Ethereal for development (provides preview URL)
      const { transporter, testAccount } = await createEtherealTransporter();
      
      const info = await transporter.sendMail({
        from: '"Book In Capital" <welcome@bookincapital.com>',
        to: email,
        subject: emailSubject,
        text: emailText,
        html: emailHtml
      });
      
      const previewUrl = nodemailer.getTestMessageUrl(info);
      
      console.log('======================================================');
      console.log('ETHEREAL WELCOME EMAIL SENT SUCCESSFULLY');
      console.log('EMAIL PREVIEW URL: %s', previewUrl);
      console.log('======================================================');
      
      return {
        success: true,
        messageId: info.messageId,
        previewUrl,
        service: 'Ethereal'
      };
    }
  } catch (error) {
    console.error('Error sending welcome email:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
};
import nodemailer from 'nodemailer';
import { Booking, Property } from '@shared/schema';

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

// Create a test account using Ethereal for local development
// In production, you would use real SMTP credentials
const createTransporter = async () => {
  // For development/testing, we'll use Ethereal which doesn't actually send emails
  // but lets you view them in a web interface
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
};

export const sendBookingConfirmation = async (
  booking: Booking, 
  property: Property,
  contactInfo: any
) => {
  try {
    const { transporter, testAccount } = await createTransporter();
    
    // Calculate nights
    const checkIn = new Date(booking.checkIn);
    const checkOut = new Date(booking.checkOut);
    const nights = Math.floor((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));
    
    // Format dates
    const formattedCheckIn = formatDate(checkIn);
    const formattedCheckOut = formatDate(checkOut);
    
    // Create email content
    const mailOptions = {
      from: '"Book In Capital" <bookings@bookincapital.com>',
      to: contactInfo.email,
      subject: `Booking Confirmation for ${property.title}`,
      text: `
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
      `,
      html: `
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
      `,
    };
    
    const info = await transporter.sendMail(mailOptions);
    
    console.log('======================================================');
    console.log('BOOKING CONFIRMATION EMAIL SENT SUCCESSFULLY');
    console.log('EMAIL PREVIEW URL: %s', nodemailer.getTestMessageUrl(info));
    console.log('======================================================');
    
    return {
      success: true,
      messageId: info.messageId,
      previewUrl: nodemailer.getTestMessageUrl(info),
    };
  } catch (error) {
    console.error('Error sending booking confirmation email:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
};

// For future use if you want to send welcome emails, password reset, etc.
export const sendWelcomeEmail = async (email: string, name: string) => {
  try {
    const { transporter } = await createTransporter();
    
    const mailOptions = {
      from: '"Book In Capital" <welcome@bookincapital.com>',
      to: email,
      subject: 'Welcome to Book In Capital',
      text: `
        Dear ${name},
        
        Welcome to Book In Capital! We're excited to have you join our community.
        
        With Book In Capital, you can:
        - Browse thousands of unique properties
        - Book your dream getaway with ease
        - Manage all your bookings in one place
        
        If you have any questions, feel free to reach out to our support team.
        
        Best regards,
        The Book In Capital Team
      `,
      html: `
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
      `,
    };
    
    const info = await transporter.sendMail(mailOptions);
    
    console.log('======================================================');
    console.log('WELCOME EMAIL SENT SUCCESSFULLY');
    console.log('EMAIL PREVIEW URL: %s', nodemailer.getTestMessageUrl(info));
    console.log('======================================================');
    
    return {
      success: true,
      messageId: info.messageId,
      previewUrl: nodemailer.getTestMessageUrl(info),
    };
  } catch (error) {
    console.error('Error sending welcome email:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
};
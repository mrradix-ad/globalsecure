import emailjs from 'emailjs-com';

// Email configuration
const emailConfig = {
  serviceId: "service_gue8ivp",
  publicKey: "UN4PhJ5UjnLfzeDeq",
  templates: {
    contact: "template_og8rkyw",        // Contact Form
    confirmation: "template_og8rkyw",   // Auto-Reply
    otp: "template_0dkxf87",            // One-Time Password
    verification: "template_verify321",  // Email Verification
    reset: "template_reset654"           // Password Reset
  }
};

// Send contact form email
export const sendContactEmail = async (formData: any) => {
  const templateParams = {
    name: formData.name,
    email: formData.email,
    subject: formData.subject,
    message: formData.message,
    to_email: "kolaapravin.mfai@gmail.com",
    message_content: `Name: ${formData.name}\nEmail: ${formData.email}\nSubject: ${formData.subject}\nMessage: ${formData.message}`,
    subject_content: "Contact Form Submission"
  };

  return emailjs.send(
    emailConfig.serviceId,
    emailConfig.templates.contact,
    templateParams,
    emailConfig.publicKey
  );
};

// Send confirmation email using Auto-Reply template
export const sendConfirmationEmail = async (email: string) => {
  const templateParams = {
    to_email: email,
    message_content: "Thank you for contacting us. We will reply within 24 hours.",
    subject_content: "We have received your message!"
  };

  return emailjs.send(
    emailConfig.serviceId,
    emailConfig.templates.confirmation, // Use Auto-Reply template
    templateParams,
    emailConfig.publicKey
  );
};

// Send OTP email
export const sendOTPEmail = async (email: string, otp: string, userRole: string) => {
  const currentTime = new Date().getTime();
  const expiryTime = currentTime + 15 * 60 * 1000;
  const templateParams = {
    to_email: email,
    to_name: email.split('@')[0],
    otp: otp,
    user_role: userRole,
    time: new Date(expiryTime).toISOString()

  };

  return emailjs.send(
    emailConfig.serviceId,
    emailConfig.templates.otp,
    templateParams,
    emailConfig.publicKey
  );
};

// Send verification email
export const sendVerificationEmail = async (email: string, verificationToken: string) => {
  const verificationLink = `${window.location.origin}/verify-email?email=${encodeURIComponent(email)}&token=${verificationToken}`;
  
  const templateParams = {
    to_email: email,
    verification_link: verificationLink
  };

  return emailjs.send(
    emailConfig.serviceId,
    emailConfig.templates.verification,
    templateParams,
    emailConfig.publicKey
  );
};

// Send password reset email
export const sendPasswordResetEmail = async (email: string, otp: string) => {
  const templateParams = {
    to_email: email,
    otp: otp
  };

  return emailjs.send(
    emailConfig.serviceId,
    emailConfig.templates.reset,
    templateParams,
    emailConfig.publicKey
  );
};

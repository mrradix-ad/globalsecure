import { logSecurityEvent } from './securityService';
import { appDataFirestoreService } from './appDataFirestoreService';

// List of common disposable/temporary email domains
const DISPOSABLE_EMAIL_DOMAINS = [
  '10minutemail.com', 'tempmail.com', 'throwawaymail.com', 'mailinator.com', 'guerrillamail.com',
  'sharklasers.com', 'grr.la', 'guerrillamail.info', 'yopmail.com', 'dispostable.com',
  'mailnesia.com', 'mailnator.com', 'trashmail.com', 'mailcatch.com', 'temp-mail.org',
  'temp-mail.ru', 'fakeinbox.com', 'tempinbox.com', 'emailondeck.com', 'spamgourmet.com',
  'getnada.com', 'maildrop.cc', 'harakirimail.com', 'mailnull.com', 'inboxalias.com',
  'tempmail.ninja', 'discard.email', 'tempr.email', 'tempmail.space', 'mintemail.com',
  'mytemp.email', 'burnermail.io', 'temp-mail.io', 'disposable-email.com', 'tempmailaddress.com',
  'temporary-mail.net', 'trash-mail.com', 'throwawayemail.com', 'fakemailgenerator.com', 'emailfake.com',
  'tempmailo.com', 'emailsendr.com', 'emailtemp.org', 'fakemail.net', 'tempmail.dev',
  'spambox.xyz', 'jetable.org', 'moakt.com', 'mohmal.com', 'incognitomail.com',
  'tempmail.plus', 'tempmail.email', 'burnermail.com', 'emailfake.ml', 'emailna.co',
  'generator.email', 'trash-mail.at', 'trashmail.ws', 'wegwerfmail.de', 'cs.email'
];

/**
 * Validates email syntax using a comprehensive regex pattern
 */
export const isValidEmailSyntax = (email: string): boolean => {
  // RFC 5322 compliant email regex
  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
  return emailRegex.test(email);
};

/**
 * Checks if the email domain is a known disposable/temporary email domain
 */
export const isDisposableEmail = (email: string): boolean => {
  const domain = email.split('@')[1].toLowerCase();
  return DISPOSABLE_EMAIL_DOMAINS.includes(domain);
};

/**
 * Simulates MX record validation for the email domain
 * In a production environment, this would make an actual DNS lookup
 */
export const hasMxRecord = async (email: string): Promise<boolean> => {
  // In a real implementation, you would use DNS lookup to check MX records
  // For this demo, we'll simulate the check with a delay and assume most domains have valid MX records
  const domain = email.split('@')[1].toLowerCase();
  
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // For demo purposes, we'll consider these domains as having invalid MX records
  const invalidMxDomains = ['invalid-domain.com', 'no-mx-record.org', 'fake-domain.net'];
  
  return !invalidMxDomains.includes(domain);
};

/**
 * Comprehensive email validation that checks syntax, disposable email, and MX records
 */
export const validateEmail = async (email: string): Promise<{ isValid: boolean; reason?: string }> => {
  // Check email syntax
  if (!isValidEmailSyntax(email)) {
    logSecurityEvent('email_validation_failure', { email, reason: 'invalid_syntax' });
    return { isValid: false, reason: 'invalid_syntax' };
  }
  
  // Check if it's a disposable email
  if (isDisposableEmail(email)) {
    logSecurityEvent('email_validation_failure', { email, reason: 'disposable_email' });
    return { isValid: false, reason: 'disposable_email' };
  }
  
  // Check MX records
  const hasMx = await hasMxRecord(email);
  if (!hasMx) {
    logSecurityEvent('email_validation_failure', { email, reason: 'no_mx_record' });
    return { isValid: false, reason: 'no_mx_record' };
  }
  
  return { isValid: true };
};

/**
 * Generates a verification token for email verification
 */
export const generateEmailVerificationToken = (): string => {
  // Generate a random token using crypto
  const array = new Uint8Array(32);
  window.crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
};

/**
 * Stores the email verification token with an expiration time
 */
export const storeEmailVerificationToken = async (email: string, token: string): Promise<void> => {
  try {
    const result = await appDataFirestoreService.storeEmailVerificationToken(email, token);
    if (!result.success) {
      console.error('Failed to store email verification token:', result.error);
    }
  } catch (error) {
    console.error('Error storing email verification token:', error);
  }
};

/**
 * Verifies an email verification token
 */
export const verifyEmailToken = async (email: string, token: string): Promise<boolean> => {
  try {
    const result = await appDataFirestoreService.verifyEmailToken(email, token);
    if (result.success && result.data) {
      // Log security event
      logSecurityEvent('email_verified', {
        email,
        timestamp: new Date().toISOString()
      });
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error verifying email token:', error);
    return false;
  }
};

/**
 * Marks an email as verified
 */
export const markEmailAsVerified = async (email: string): Promise<void> => {
  try {
    const result = await appDataFirestoreService.markEmailAsVerified(email);
    if (!result.success) {
      console.error('Failed to mark email as verified:', result.error);
    }
  } catch (error) {
    console.error('Error marking email as verified:', error);
  }
};

/**
 * Checks if an email is verified
 */
export const isEmailVerified = async (email: string): Promise<boolean> => {
  try {
    const result = await appDataFirestoreService.isEmailVerified(email);
    return result.success ? (result.data || false) : false;
  } catch (error) {
    console.error('Error checking email verification:', error);
    return false;
  }
};
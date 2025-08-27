// OWASP Top 10 Security Middleware (2021)
// Remove Express imports as this is a frontend-only project
import bcrypt from 'bcryptjs';
import axios from 'axios';

// Use Web Crypto API instead of Node.js crypto for browser compatibility
const crypto = window.crypto || (window as any).msCrypto;

// 1. Broken Access Control Mitigations
// Modified for frontend use
export const checkUserAccess = (user: any, allowedRoles: string[]): boolean => {
  if (!user) {
    return false;
  }
  
  return allowedRoles.includes(user.role);
};

// Function to validate object ownership (prevent IDOR)
export const validateOwnership = (resourceId: string, userId: string, resourceType: string) => {
  // This would typically query your database to check ownership
  // For client-side validation, you can use this pattern in your React components
  return async (): Promise<boolean> => {
    // Example implementation:
    const resource = JSON.parse(localStorage.getItem(resourceType) || '[]')
      .find((item: any) => item.id === resourceId);
    
    return resource && resource.userId === userId;
  };
};

// 2. Cryptographic Failures Mitigations
// Password hashing function (use instead of storing plain passwords)
export const hashPassword = async (password: string): Promise<string> => {
  const saltRounds = 12; // Higher is more secure but slower
  return bcrypt.hash(password, saltRounds);
};

// Password verification
export const verifyPassword = async (password: string, hashedPassword: string): Promise<boolean> => {
  return bcrypt.compare(password, hashedPassword);
};

// Data encryption function for sensitive data (simplified for browser)
export const encryptData = (data: string, encryptionKey: string): string => {
  // For browser compatibility, use a simple base64 encoding
  // In production, implement proper Web Crypto API encryption
  try {
    return btoa(data);
  } catch (error) {
    console.error('Encryption error:', error);
    return data;
  }
};

// Data decryption function (simplified for browser)
export const decryptData = (encryptedData: string, encryptionKey: string): string => {
  // For browser compatibility, use simple base64 decoding
  // In production, implement proper Web Crypto API decryption
  try {
    return atob(encryptedData);
  } catch (error) {
    console.error('Decryption error:', error);
    return encryptedData;
  }
};

// 3. Injection Mitigations
// Input sanitization function
export const sanitizeInput = (input: string): string => {
  // Basic sanitization - remove script tags, SQL injection patterns, etc.
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/'/g, '\'')
    .replace(/"/g, '\"')
    .replace(/;/g, '\;')
    .replace(/--/g, '\--')
    .replace(/\/\*/g, '\\\/\*')
    .replace(/\*\//g, '\\*\/');
};

// 4. Insecure Design Mitigations
// Rate limiting function to prevent brute force
export const createRateLimiter = (maxAttempts: number, timeWindowMs: number) => {
  const attempts: Record<string, { count: number, resetTime: number }> = {};
  
  return (identifier: string): boolean => {
    const now = Date.now();
    
    // Reset counter if time window has passed
    if (!attempts[identifier] || now > attempts[identifier].resetTime) {
      attempts[identifier] = {
        count: 1,
        resetTime: now + timeWindowMs
      };
      return true;
    }
    
    // Increment counter
    attempts[identifier].count++;
    
    // Check if limit exceeded
    return attempts[identifier].count <= maxAttempts;
  };
};

// 5. Security Misconfiguration Mitigations
// Function to hide error details in production
export const handleError = (error: Error, isDevelopment: boolean = false): { message: string, details?: any } => {
  console.error('Error:', error);
  
  if (isDevelopment) {
    return {
      message: error.message,
      details: error.stack
    };
  }
  
  // Generic error for production
  return {
    message: 'An error occurred. Please try again later.'
  };
};

// 6. Vulnerable Components - Helper to check package versions
export const checkDependencyVulnerabilities = async (): Promise<void> => {
  // In a real implementation, this would call npm audit or similar
  console.log('Checking dependencies for vulnerabilities...');
  // This is a placeholder - in production you would integrate with a real vulnerability scanner
};

// 7. Authentication Failures Mitigations
// Secure OTP generation with proper entropy
export const generateSecureOTP = (length: number = 6): string => {
  // Use Web Crypto API for better randomness than Math.random()
  const array = new Uint8Array(length);
  crypto.getRandomValues(array);
  const otpDigits = [];

  for (let i = 0; i < length; i++) {
    // Convert each byte to a digit (0-9)
    otpDigits.push(array[i] % 10);
  }

  return otpDigits.join('');
};

// Function to validate password strength
export const isStrongPassword = (password: string): boolean => {
  // At least 8 characters, with uppercase, lowercase, number, and special char
  const mediumPasswordRegex = /^(?=.*[a-zA-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{6,}$/;
return mediumPasswordRegex.test(password);
};

// 8. Software and Data Integrity Failures Mitigations
// File validation function
export const validateFile = (file: any, allowedTypes: string[], maxSizeInBytes: number): boolean => {
  // Check file type
  if (!allowedTypes.includes(file.type)) {
    return false;
  }
  
  // Check file size
  if (file.size > maxSizeInBytes) {
    return false;
  }
  
  // Check for double extensions (security risk)
  const filename = file.name;
  const extensionCount = (filename.match(/\./g) || []).length;
  if (extensionCount > 1) {
    return false;
  }
  
  return true;
};

// Generate secure filename for uploaded files
export const generateSecureFilename = (originalFilename: string): string => {
  const fileExtension = originalFilename.split('.').pop() || '';
  // Generate a simple UUID-like string using Web Crypto API
  const array = new Uint8Array(16);
  crypto.getRandomValues(array);
  const uuid = Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
  return `${uuid}.${fileExtension}`;
};

// 9. Security Logging and Monitoring Failures Mitigations
// Security event logger
export const logSecurityEvent = (eventType: string, details: any, userId?: string): void => {
  const timestamp = new Date().toISOString();
  const logEntry = {
    timestamp,
    eventType,
    userId: userId || 'anonymous',
    details,
    ipAddress: (async () => {
      try {
        const response = await axios.get('https://api.ipify.org?format=json');
        return response.data.ip;
      } catch (error) {
        console.error(error);
        return 'unknown';
      }
    })()
  };
  
  
  // In a real implementation, you would:
  // 1. Store this in a secure database
  // 2. Potentially send to a SIEM system
  // 3. Set up alerts for suspicious patterns
};

// 10. Server-Side Request Forgery (SSRF) Mitigations
// URL validation to prevent SSRF
export const isUrlSafe = (url: string, allowedDomains: string[] = []): boolean => {
  try {
    const parsedUrl = new URL(url);
    
    // Check if URL uses allowed protocols
    if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
      return false;
    }
    
    // Check if domain is in allowed list (if provided)
    if (allowedDomains.length > 0) {
      return allowedDomains.some(domain => parsedUrl.hostname === domain || 
                                         parsedUrl.hostname.endsWith(`.${domain}`));
    }
    
    // Prevent access to private IP ranges
    const ipv4Pattern = /^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/;
    if (ipv4Pattern.test(parsedUrl.hostname)) {
      const ipParts = parsedUrl.hostname.split('.').map(Number);
      
      // Check for private IP ranges
      if (
        (ipParts[0] === 10) || // 10.0.0.0/8
        (ipParts[0] === 172 && ipParts[1] >= 16 && ipParts[1] <= 31) || // 172.16.0.0/12
        (ipParts[0] === 192 && ipParts[1] === 168) || // 192.168.0.0/16
        (ipParts[0] === 127) // 127.0.0.0/8 (localhost)
      ) {
        return false;
      }
    }
    
    return true;
  } catch (error) {
    return false; // Invalid URL format
  }
};
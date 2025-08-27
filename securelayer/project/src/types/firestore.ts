// Centralized TypeScript types for Firestore operations

// Common result type for all Firestore operations
export interface FirestoreResult<T> {
  success: boolean;
  data?: T;
  error?: string;
}

// Loading state interface
export interface LoadingState {
  isLoading: boolean;
  error?: string;
}

// Blog Post interface
export interface BlogPost {
  id: string;
  title: string;
  content: string;
  excerpt: string;
  author: string;
  publishDate: string;
  status: 'draft' | 'published';
  imageUrl?: string;
  category: string;
  userId: string;
  createdAt?: any; // Firestore Timestamp
  updatedAt?: any; // Firestore Timestamp
}

// User Data interface
export interface UserData {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'blogger' | 'team' | 'intern' | 'user';
  status: 'active' | 'inactive' | 'pending' | 'approved' | 'rejected';
  joinDate: string;
  lastLogin?: string;
  password?: string; // For demo purposes - in production, use Firebase Auth
  teamApproved?: boolean;
  adminApproved?: boolean;
  createdAt?: any; // Firestore Timestamp
  updatedAt?: any; // Firestore Timestamp
}

// Settings interface
export interface Settings {
  siteName: string;
  siteDescription: string;
  contactEmail: string;
  enableNotifications: boolean;
  darkMode: boolean;
  maintenanceMode: boolean;
  securityLevel: string;
  updatedAt?: any; // Firestore Timestamp
}

// Search data interface
export interface SearchData {
  userId: string;
  recentSearches: string[];
  updatedAt?: any; // Firestore Timestamp
}

// Security-related interfaces
export interface AccountLockData {
  email: string;
  lockedAt: number;
  lockedUntil: number;
  updatedAt?: any; // Firestore Timestamp
}

export interface OTPData {
  email: string;
  otp: string;
  expiresAt: number;
  purpose?: string;
  updatedAt?: any; // Firestore Timestamp
}

export interface EmailVerificationData {
  email: string;
  token: string;
  expiresAt: number;
  updatedAt?: any; // Firestore Timestamp
}

export interface FailedLoginAttempt {
  email: string;
  count: number;
  lastFailedAt: number;
  updatedAt?: any; // Firestore Timestamp
}

export interface VerifiedEmail {
  email: string;
  verifiedAt: any; // Firestore Timestamp
  updatedAt?: any; // Firestore Timestamp
}

// Service result types for specific operations
export interface BlogServiceResult<T> extends FirestoreResult<T> {}
export interface UserServiceResult<T> extends FirestoreResult<T> {}
export interface AppDataServiceResult<T> extends FirestoreResult<T> {}

// Authentication context types
export interface AuthUser {
  uid: string;
  email: string;
  displayName?: string;
  role?: string;
}

export interface AuthContextType {
  user: AuthUser | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  register: (userData: RegisterData) => Promise<boolean>;
  loading: boolean;
  error: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  role: 'admin' | 'blogger' | 'team' | 'intern' | 'user';
}

// Component prop types
export interface BlogFormData {
  title: string;
  content: string;
  excerpt: string;
  category: string;
  imageUrl: string;
}

export interface UserFormData {
  name: string;
  email: string;
  role: 'admin' | 'blogger' | 'team' | 'intern' | 'user';
  status: 'active' | 'inactive' | 'pending' | 'approved' | 'rejected';
}

// Firestore collection names (for consistency)
export const FIRESTORE_COLLECTIONS = {
  BLOGS: 'blogs',
  USERS: 'users',
  APP_SETTINGS: 'appSettings',
  USER_SEARCH_DATA: 'userSearchData',
  ACCOUNT_LOCKS: 'accountLocks',
  FAILED_LOGIN_ATTEMPTS: 'failedLoginAttempts',
  OTP_DATA: 'otpData',
  EMAIL_VERIFICATIONS: 'emailVerifications',
  VERIFIED_EMAILS: 'verifiedEmails',
} as const;

// Firestore document IDs (for settings and other singleton documents)
export const FIRESTORE_DOCUMENT_IDS = {
  SITE_SETTINGS: 'siteSettings',
} as const;

// Error messages
export const FIRESTORE_ERROR_MESSAGES = {
  USER_NOT_AUTHENTICATED: 'User not authenticated',
  DOCUMENT_NOT_FOUND: 'Document not found',
  PERMISSION_DENIED: 'Permission denied',
  NETWORK_ERROR: 'Network error occurred',
  UNKNOWN_ERROR: 'An unknown error occurred',
} as const;

// Validation types
export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

export interface EmailValidationResult extends ValidationResult {
  isDisposable?: boolean;
  domain?: string;
}

// Batch operation types
export interface BatchOperation {
  type: 'set' | 'update' | 'delete';
  collectionName: string;
  documentId: string;
  data?: any;
}

// Real-time listener types
export type UnsubscribeFunction = () => void;

export interface RealtimeCallback<T> {
  (data: T, error?: string): void;
}

export interface RealtimeCollectionCallback<T> {
  (data: T[], error?: string): void;
}

// Migration helper types
export interface MigrationResult {
  success: boolean;
  migratedCount: number;
  errors: string[];
}

export interface LocalStorageData {
  [key: string]: any;
}

// Query constraint types (for Firestore queries)
export interface QueryConstraint {
  field: string;
  operator: '==' | '!=' | '<' | '<=' | '>' | '>=' | 'in' | 'not-in' | 'array-contains' | 'array-contains-any';
  value: any;
}

export interface OrderByConstraint {
  field: string;
  direction: 'asc' | 'desc';
}

// Pagination types
export interface PaginationOptions {
  limit?: number;
  startAfter?: any;
  endBefore?: any;
}

export interface PaginatedResult<T> {
  data: T[];
  hasMore: boolean;
  lastDocument?: any;
  firstDocument?: any;
}

// Security event types
export interface SecurityEvent {
  type: 'login' | 'logout' | 'failed_login' | 'account_locked' | 'email_verified' | 'password_reset';
  email?: string;
  userId?: string;
  timestamp: string;
  metadata?: Record<string, any>;
}

// Component state types
export interface ComponentLoadingState {
  loading: boolean;
  error: string;
  data?: any;
}

export interface FormState<T> {
  data: T;
  errors: Record<keyof T, string>;
  isSubmitting: boolean;
  isDirty: boolean;
}

// API response types (for external services)
export interface APIResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: string[];
}

// File upload types
export interface FileUploadResult {
  success: boolean;
  url?: string;
  error?: string;
}

// Notification types
export interface NotificationData {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  userId: string;
}

// Analytics types
export interface AnalyticsEvent {
  name: string;
  parameters?: Record<string, any>;
  timestamp: string;
  userId?: string;
}

// Cache types
export interface CacheEntry<T> {
  data: T;
  timestamp: number;
  expiresAt: number;
}

export interface CacheOptions {
  ttl?: number; // Time to live in milliseconds
  maxSize?: number;
}

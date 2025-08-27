import { blogFirestoreService } from '../services/blogFirestoreService';
import { userFirestoreService } from '../services/userFirestoreService';
import { appDataFirestoreService } from '../services/appDataFirestoreService';
import { 
  recordFailedLoginAttempt, 
  isAccountLocked, 
  resetFailedLoginAttempts 
} from '../services/accountLockService';
import { 
  storeEmailVerificationToken, 
  verifyEmailToken, 
  isEmailVerified 
} from '../services/emailValidationService';

// Test data
const testBlogPost = {
  title: 'Test Blog Post',
  content: 'This is a test blog post content.',
  excerpt: 'Test excerpt',
  author: 'Test Author',
  publishDate: '2024-01-01',
  status: 'draft' as const,
  category: 'Technology',
  userId: 'test-user-id'
};

const testUser = {
  name: 'Test User',
  email: 'test@example.com',
  role: 'user' as const,
  status: 'active' as const,
  joinDate: '2024-01-01'
};

const testSettings = {
  siteName: 'Test Site',
  siteDescription: 'Test Description',
  contactEmail: 'contact@test.com',
  enableNotifications: true,
  darkMode: false,
  maintenanceMode: false,
  securityLevel: 'high'
};

/**
 * Test Blog Operations
 */
export const testBlogOperations = async (): Promise<boolean> => {
  console.log('🧪 Testing Blog Operations...');
  
  try {
    // Test creating a blog
    const createResult = await blogFirestoreService.createBlog(testBlogPost);
    if (!createResult.success || !createResult.data) {
      console.error('❌ Failed to create blog:', createResult.error);
      return false;
    }
    
    const blogId = createResult.data;
    console.log('✅ Blog created successfully with ID:', blogId);
    
    // Test getting the blog
    const getResult = await blogFirestoreService.getBlogById(blogId);
    if (!getResult.success || !getResult.data) {
      console.error('❌ Failed to get blog:', getResult.error);
      return false;
    }
    
    console.log('✅ Blog retrieved successfully');
    
    // Test updating the blog
    const updateResult = await blogFirestoreService.updateBlog(blogId, {
      title: 'Updated Test Blog Post'
    });
    if (!updateResult.success) {
      console.error('❌ Failed to update blog:', updateResult.error);
      return false;
    }
    
    console.log('✅ Blog updated successfully');
    
    // Test getting user blogs
    const userBlogsResult = await blogFirestoreService.getUserBlogs();
    if (!userBlogsResult.success) {
      console.error('❌ Failed to get user blogs:', userBlogsResult.error);
      return false;
    }
    
    console.log('✅ User blogs retrieved successfully');
    
    // Test deleting the blog
    const deleteResult = await blogFirestoreService.deleteBlog(blogId);
    if (!deleteResult.success) {
      console.error('❌ Failed to delete blog:', deleteResult.error);
      return false;
    }
    
    console.log('✅ Blog deleted successfully');
    
    return true;
  } catch (error) {
    console.error('❌ Blog operations test failed:', error);
    return false;
  }
};

/**
 * Test User Operations
 */
export const testUserOperations = async (): Promise<boolean> => {
  console.log('🧪 Testing User Operations...');
  
  try {
    // Test creating a user
    const createResult = await userFirestoreService.createUser(testUser);
    if (!createResult.success || !createResult.data) {
      console.error('❌ Failed to create user:', createResult.error);
      return false;
    }
    
    const userId = createResult.data;
    console.log('✅ User created successfully with ID:', userId);
    
    // Test getting user by email
    const getUserResult = await userFirestoreService.getUserByEmail(testUser.email);
    if (!getUserResult.success || !getUserResult.data) {
      console.error('❌ Failed to get user by email:', getUserResult.error);
      return false;
    }
    
    console.log('✅ User retrieved by email successfully');
    
    // Test updating user
    const updateResult = await userFirestoreService.updateUser(userId, {
      name: 'Updated Test User'
    });
    if (!updateResult.success) {
      console.error('❌ Failed to update user:', updateResult.error);
      return false;
    }
    
    console.log('✅ User updated successfully');
    
    // Test getting users by role
    const roleUsersResult = await userFirestoreService.getUsersByRole('user');
    if (!roleUsersResult.success) {
      console.error('❌ Failed to get users by role:', roleUsersResult.error);
      return false;
    }
    
    console.log('✅ Users by role retrieved successfully');
    
    // Test deleting user
    const deleteResult = await userFirestoreService.deleteUser(userId);
    if (!deleteResult.success) {
      console.error('❌ Failed to delete user:', deleteResult.error);
      return false;
    }
    
    console.log('✅ User deleted successfully');
    
    return true;
  } catch (error) {
    console.error('❌ User operations test failed:', error);
    return false;
  }
};

/**
 * Test Settings Operations
 */
export const testSettingsOperations = async (): Promise<boolean> => {
  console.log('🧪 Testing Settings Operations...');
  
  try {
    // Test updating settings
    const updateResult = await appDataFirestoreService.updateSettings(testSettings);
    if (!updateResult.success) {
      console.error('❌ Failed to update settings:', updateResult.error);
      return false;
    }
    
    console.log('✅ Settings updated successfully');
    
    // Test getting settings
    const getResult = await appDataFirestoreService.getSettings();
    if (!getResult.success || !getResult.data) {
      console.error('❌ Failed to get settings:', getResult.error);
      return false;
    }
    
    console.log('✅ Settings retrieved successfully');
    
    // Verify settings data
    if (getResult.data.siteName !== testSettings.siteName) {
      console.error('❌ Settings data mismatch');
      return false;
    }
    
    console.log('✅ Settings data verified successfully');
    
    return true;
  } catch (error) {
    console.error('❌ Settings operations test failed:', error);
    return false;
  }
};

/**
 * Test Search Operations
 */
export const testSearchOperations = async (): Promise<boolean> => {
  console.log('🧪 Testing Search Operations...');
  
  try {
    // Test adding recent search
    const addResult = await appDataFirestoreService.addRecentSearch('test search');
    if (!addResult.success) {
      console.error('❌ Failed to add recent search:', addResult.error);
      return false;
    }
    
    console.log('✅ Recent search added successfully');
    
    // Test getting recent searches
    const getResult = await appDataFirestoreService.getRecentSearches();
    if (!getResult.success) {
      console.error('❌ Failed to get recent searches:', getResult.error);
      return false;
    }
    
    console.log('✅ Recent searches retrieved successfully');
    
    // Verify search was added
    if (!getResult.data || !getResult.data.includes('test search')) {
      console.error('❌ Recent search not found in results');
      return false;
    }
    
    console.log('✅ Recent search verified successfully');
    
    return true;
  } catch (error) {
    console.error('❌ Search operations test failed:', error);
    return false;
  }
};

/**
 * Test Security Operations
 */
export const testSecurityOperations = async (): Promise<boolean> => {
  console.log('🧪 Testing Security Operations...');
  
  try {
    const testEmail = 'security-test@example.com';
    
    // Test recording failed login attempts
    const failedAttemptResult = await recordFailedLoginAttempt(testEmail);
    if (!failedAttemptResult || typeof failedAttemptResult.attemptsRemaining !== 'number') {
      console.error('❌ Failed to record failed login attempt');
      return false;
    }
    
    console.log('✅ Failed login attempt recorded successfully');
    
    // Test checking account lock status
    const lockStatusResult = await isAccountLocked(testEmail);
    if (typeof lockStatusResult !== 'boolean') {
      console.error('❌ Failed to check account lock status');
      return false;
    }
    
    console.log('✅ Account lock status checked successfully');
    
    // Test resetting failed login attempts
    await resetFailedLoginAttempts(testEmail);
    console.log('✅ Failed login attempts reset successfully');
    
    // Test email verification
    const token = 'test-verification-token';
    await storeEmailVerificationToken(testEmail, token);
    console.log('✅ Email verification token stored successfully');
    
    const verifyResult = await verifyEmailToken(testEmail, token);
    if (!verifyResult) {
      console.error('❌ Failed to verify email token');
      return false;
    }
    
    console.log('✅ Email token verified successfully');
    
    const isVerifiedResult = await isEmailVerified(testEmail);
    if (!isVerifiedResult) {
      console.error('❌ Email verification status check failed');
      return false;
    }
    
    console.log('✅ Email verification status confirmed');
    
    return true;
  } catch (error) {
    console.error('❌ Security operations test failed:', error);
    return false;
  }
};

/**
 * Run all migration tests
 */
export const runAllMigrationTests = async (): Promise<void> => {
  console.log('🚀 Starting Firestore Migration Tests...\n');
  
  const tests = [
    { name: 'Blog Operations', test: testBlogOperations },
    { name: 'User Operations', test: testUserOperations },
    { name: 'Settings Operations', test: testSettingsOperations },
    { name: 'Search Operations', test: testSearchOperations },
    { name: 'Security Operations', test: testSecurityOperations }
  ];
  
  let passedTests = 0;
  let totalTests = tests.length;
  
  for (const { name, test } of tests) {
    console.log(`\n📋 Running ${name} Test...`);
    try {
      const result = await test();
      if (result) {
        console.log(`✅ ${name} Test PASSED`);
        passedTests++;
      } else {
        console.log(`❌ ${name} Test FAILED`);
      }
    } catch (error) {
      console.error(`❌ ${name} Test FAILED with error:`, error);
    }
  }
  
  console.log(`\n📊 Test Results: ${passedTests}/${totalTests} tests passed`);
  
  if (passedTests === totalTests) {
    console.log('🎉 All migration tests passed! The localStorage to Firestore migration is successful.');
  } else {
    console.log('⚠️  Some tests failed. Please review the errors above and fix the issues.');
  }
};

// Export for use in other files
export default {
  runAllMigrationTests,
  testBlogOperations,
  testUserOperations,
  testSettingsOperations,
  testSearchOperations,
  testSecurityOperations
};

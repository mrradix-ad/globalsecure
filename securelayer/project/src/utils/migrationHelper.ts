/**
 * Migration Helper Utility
 * This utility helps migrate existing localStorage data to Firestore
 * Run this once after deploying the Firestore migration to preserve existing data
 */

import { blogFirestoreService } from '../services/blogFirestoreService';
import { userFirestoreService } from '../services/userFirestoreService';
import { appDataFirestoreService } from '../services/appDataFirestoreService';
import { BlogPost, UserData, Settings } from '../types/firestore';

interface MigrationResult {
  success: boolean;
  migratedCount: number;
  errors: string[];
}

interface MigrationSummary {
  blogs: MigrationResult;
  users: MigrationResult;
  settings: MigrationResult;
  searches: MigrationResult;
  verifiedEmails: MigrationResult;
  totalMigrated: number;
  totalErrors: number;
}

/**
 * Migrate blog posts from localStorage to Firestore
 */
export const migrateBlogPosts = async (): Promise<MigrationResult> => {
  const result: MigrationResult = {
    success: true,
    migratedCount: 0,
    errors: []
  };

  try {
    const savedBlogs = localStorage.getItem('blogPosts');
    if (!savedBlogs) {
      console.log('📝 No blog posts found in localStorage');
      return result;
    }

    const blogs: BlogPost[] = JSON.parse(savedBlogs);
    console.log(`📝 Found ${blogs.length} blog posts to migrate`);

    for (const blog of blogs) {
      try {
        // Ensure required fields are present
        if (!blog.userId || !blog.title || !blog.content) {
          result.errors.push(`Blog "${blog.title || 'Unknown'}" missing required fields`);
          continue;
        }

        const blogData = {
          title: blog.title,
          content: blog.content,
          excerpt: blog.excerpt || '',
          author: blog.author || 'Unknown',
          publishDate: blog.publishDate || new Date().toISOString().split('T')[0],
          status: blog.status || 'draft' as const,
          category: blog.category || 'General',
          userId: blog.userId,
          imageUrl: blog.imageUrl
        };

        const createResult = await blogFirestoreService.createBlog(blogData);
        if (createResult.success) {
          result.migratedCount++;
          console.log(`✅ Migrated blog: "${blog.title}"`);
        } else {
          result.errors.push(`Failed to migrate blog "${blog.title}": ${createResult.error}`);
        }
      } catch (error) {
        result.errors.push(`Error migrating blog "${blog.title}": ${error}`);
      }
    }

    if (result.errors.length > 0) {
      result.success = false;
    }

    return result;
  } catch (error) {
    result.success = false;
    result.errors.push(`Failed to parse blog posts from localStorage: ${error}`);
    return result;
  }
};

/**
 * Migrate users from localStorage to Firestore
 */
export const migrateUsers = async (): Promise<MigrationResult> => {
  const result: MigrationResult = {
    success: true,
    migratedCount: 0,
    errors: []
  };

  try {
    const userTypes = ['admins', 'bloggers', 'teamMembers', 'interns', 'users'];
    
    for (const userType of userTypes) {
      const savedUsers = localStorage.getItem(userType);
      if (!savedUsers) continue;

      const users: any[] = JSON.parse(savedUsers);
      console.log(`👥 Found ${users.length} ${userType} to migrate`);

      for (const user of users) {
        try {
          // Map localStorage user structure to Firestore structure
          const userData = {
            name: user.name || 'Unknown',
            email: user.email,
            role: user.role || mapUserTypeToRole(userType),
            status: user.status || 'active' as const,
            joinDate: user.joinDate || new Date().toISOString().split('T')[0],
            lastLogin: user.lastLogin,
            password: user.password, // For demo purposes
            teamApproved: user.teamApproved,
            adminApproved: user.adminApproved
          };

          // Check if user already exists
          const existingUser = await userFirestoreService.getUserByEmail(userData.email);
          if (existingUser.success) {
            console.log(`⚠️  User ${userData.email} already exists, skipping`);
            continue;
          }

          const createResult = await userFirestoreService.createUser(userData);
          if (createResult.success) {
            result.migratedCount++;
            console.log(`✅ Migrated user: ${userData.email}`);
          } else {
            result.errors.push(`Failed to migrate user ${userData.email}: ${createResult.error}`);
          }
        } catch (error) {
          result.errors.push(`Error migrating user ${user.email}: ${error}`);
        }
      }
    }

    if (result.errors.length > 0) {
      result.success = false;
    }

    return result;
  } catch (error) {
    result.success = false;
    result.errors.push(`Failed to migrate users: ${error}`);
    return result;
  }
};

/**
 * Migrate settings from localStorage to Firestore
 */
export const migrateSettings = async (): Promise<MigrationResult> => {
  const result: MigrationResult = {
    success: true,
    migratedCount: 0,
    errors: []
  };

  try {
    const savedSettings = localStorage.getItem('siteSettings');
    if (!savedSettings) {
      console.log('⚙️  No settings found in localStorage');
      return result;
    }

    const settings: Settings = JSON.parse(savedSettings);
    console.log('⚙️  Found settings to migrate');

    const updateResult = await appDataFirestoreService.updateSettings(settings);
    if (updateResult.success) {
      result.migratedCount = 1;
      console.log('✅ Settings migrated successfully');
    } else {
      result.success = false;
      result.errors.push(`Failed to migrate settings: ${updateResult.error}`);
    }

    return result;
  } catch (error) {
    result.success = false;
    result.errors.push(`Failed to parse settings from localStorage: ${error}`);
    return result;
  }
};

/**
 * Migrate recent searches from localStorage to Firestore
 */
export const migrateRecentSearches = async (): Promise<MigrationResult> => {
  const result: MigrationResult = {
    success: true,
    migratedCount: 0,
    errors: []
  };

  try {
    const savedSearches = localStorage.getItem('recentSearches');
    if (!savedSearches) {
      console.log('🔍 No recent searches found in localStorage');
      return result;
    }

    const searches: string[] = JSON.parse(savedSearches);
    console.log(`🔍 Found ${searches.length} recent searches to migrate`);

    // Note: Recent searches are user-specific, so they can only be migrated
    // when a user is authenticated. This migration should be run per user.
    for (const search of searches) {
      try {
        const addResult = await appDataFirestoreService.addRecentSearch(search);
        if (addResult.success) {
          result.migratedCount++;
          console.log(`✅ Migrated search: "${search}"`);
        } else {
          result.errors.push(`Failed to migrate search "${search}": ${addResult.error}`);
        }
      } catch (error) {
        result.errors.push(`Error migrating search "${search}": ${error}`);
      }
    }

    if (result.errors.length > 0) {
      result.success = false;
    }

    return result;
  } catch (error) {
    result.success = false;
    result.errors.push(`Failed to parse recent searches from localStorage: ${error}`);
    return result;
  }
};

/**
 * Migrate verified emails from localStorage to Firestore
 */
export const migrateVerifiedEmails = async (): Promise<MigrationResult> => {
  const result: MigrationResult = {
    success: true,
    migratedCount: 0,
    errors: []
  };

  try {
    const savedEmails = localStorage.getItem('verified_emails');
    if (!savedEmails) {
      console.log('📧 No verified emails found in localStorage');
      return result;
    }

    const emails: string[] = JSON.parse(savedEmails);
    console.log(`📧 Found ${emails.length} verified emails to migrate`);

    for (const email of emails) {
      try {
        const markResult = await appDataFirestoreService.markEmailAsVerified(email);
        if (markResult.success) {
          result.migratedCount++;
          console.log(`✅ Migrated verified email: ${email}`);
        } else {
          result.errors.push(`Failed to migrate verified email ${email}: ${markResult.error}`);
        }
      } catch (error) {
        result.errors.push(`Error migrating verified email ${email}: ${error}`);
      }
    }

    if (result.errors.length > 0) {
      result.success = false;
    }

    return result;
  } catch (error) {
    result.success = false;
    result.errors.push(`Failed to parse verified emails from localStorage: ${error}`);
    return result;
  }
};

/**
 * Run complete migration from localStorage to Firestore
 */
export const runCompleteMigration = async (): Promise<MigrationSummary> => {
  console.log('🚀 Starting complete localStorage to Firestore migration...\n');

  const summary: MigrationSummary = {
    blogs: { success: true, migratedCount: 0, errors: [] },
    users: { success: true, migratedCount: 0, errors: [] },
    settings: { success: true, migratedCount: 0, errors: [] },
    searches: { success: true, migratedCount: 0, errors: [] },
    verifiedEmails: { success: true, migratedCount: 0, errors: [] },
    totalMigrated: 0,
    totalErrors: 0
  };

  // Run all migrations
  console.log('📝 Migrating blog posts...');
  summary.blogs = await migrateBlogPosts();

  console.log('\n👥 Migrating users...');
  summary.users = await migrateUsers();

  console.log('\n⚙️  Migrating settings...');
  summary.settings = await migrateSettings();

  console.log('\n🔍 Migrating recent searches...');
  summary.searches = await migrateRecentSearches();

  console.log('\n📧 Migrating verified emails...');
  summary.verifiedEmails = await migrateVerifiedEmails();

  // Calculate totals
  summary.totalMigrated = 
    summary.blogs.migratedCount +
    summary.users.migratedCount +
    summary.settings.migratedCount +
    summary.searches.migratedCount +
    summary.verifiedEmails.migratedCount;

  summary.totalErrors = 
    summary.blogs.errors.length +
    summary.users.errors.length +
    summary.settings.errors.length +
    summary.searches.errors.length +
    summary.verifiedEmails.errors.length;

  // Print summary
  console.log('\n📊 Migration Summary:');
  console.log(`✅ Blog Posts: ${summary.blogs.migratedCount} migrated`);
  console.log(`✅ Users: ${summary.users.migratedCount} migrated`);
  console.log(`✅ Settings: ${summary.settings.migratedCount} migrated`);
  console.log(`✅ Recent Searches: ${summary.searches.migratedCount} migrated`);
  console.log(`✅ Verified Emails: ${summary.verifiedEmails.migratedCount} migrated`);
  console.log(`\n📈 Total Items Migrated: ${summary.totalMigrated}`);
  console.log(`❌ Total Errors: ${summary.totalErrors}`);

  if (summary.totalErrors > 0) {
    console.log('\n⚠️  Errors encountered during migration:');
    [summary.blogs, summary.users, summary.settings, summary.searches, summary.verifiedEmails]
      .forEach((result, index) => {
        const names = ['Blog Posts', 'Users', 'Settings', 'Recent Searches', 'Verified Emails'];
        if (result.errors.length > 0) {
          console.log(`\n${names[index]} Errors:`);
          result.errors.forEach(error => console.log(`  - ${error}`));
        }
      });
  }

  if (summary.totalMigrated > 0) {
    console.log('\n🎉 Migration completed! You can now safely remove localStorage data.');
    console.log('💡 Consider running the test suite to validate the migration.');
  } else {
    console.log('\n📭 No data found to migrate from localStorage.');
  }

  return summary;
};

/**
 * Helper function to map localStorage user types to Firestore roles
 */
const mapUserTypeToRole = (userType: string): string => {
  const mapping: Record<string, string> = {
    'admins': 'admin',
    'bloggers': 'blogger',
    'teamMembers': 'team',
    'interns': 'intern',
    'users': 'user'
  };
  return mapping[userType] || 'user';
};

/**
 * Clean up localStorage after successful migration
 * WARNING: Only call this after confirming the migration was successful!
 */
export const cleanupLocalStorage = (): void => {
  const keysToRemove = [
    'blogPosts',
    'admins',
    'bloggers',
    'teamMembers',
    'interns',
    'users',
    'siteSettings',
    'recentSearches',
    'verified_emails',
    'failed_login_attempts',
    'locked_accounts'
  ];

  console.log('🧹 Cleaning up localStorage...');
  
  keysToRemove.forEach(key => {
    if (localStorage.getItem(key)) {
      localStorage.removeItem(key);
      console.log(`✅ Removed ${key} from localStorage`);
    }
  });

  console.log('🎉 localStorage cleanup completed!');
};

export default {
  runCompleteMigration,
  migrateBlogPosts,
  migrateUsers,
  migrateSettings,
  migrateRecentSearches,
  migrateVerifiedEmails,
  cleanupLocalStorage
};

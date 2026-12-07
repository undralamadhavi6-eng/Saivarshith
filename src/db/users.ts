import { eq } from 'drizzle-orm';
import { db } from './index.ts';
import { customContent, siteSettings, userProfiles, users } from './schema.ts';

const INITIAL_ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'undralamadhavi6@gmail.com')
  .trim()
  .toLowerCase();

export async function getOrCreateUser(
  uid: string,
  email: string,
  displayName = '',
  emailVerified = true,
) {
  try {
    const normalizedEmail = email.toLowerCase().trim();
    const defaultRole =
      emailVerified && normalizedEmail === INITIAL_ADMIN_EMAIL ? 'admin' : 'student';

    const existing = await db.select().from(users).where(eq(users.uid, uid));
    const existingRole = existing[0]?.role;
    const role =
      emailVerified && existingRole && existingRole !== 'student'
        ? existingRole
        : defaultRole;
    const resolvedDisplayName = displayName.trim() || existing[0]?.displayName || '';

    const result = await db
      .insert(users)
      .values({
        uid,
        email: normalizedEmail,
        displayName: resolvedDisplayName,
        role,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email: normalizedEmail,
          displayName: resolvedDisplayName,
          role,
        },
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error('Database error in getOrCreateUser:', error);
    throw new Error('Failed to synchronize user account.', { cause: error });
  }
}

export async function updateUserDisplayName(userId: number, displayName: string) {
  try {
    const cleanName = displayName.trim().slice(0, 100);
    const updated = await db
      .update(users)
      .set({ displayName: cleanName })
      .where(eq(users.id, userId))
      .returning();
    return updated[0] || null;
  } catch (error) {
    console.error('Database error in updateUserDisplayName:', error);
    throw new Error('Failed to update display name.', { cause: error });
  }
}

export async function getUserProfile(userId: number) {
  try {
    const rows = await db
      .select()
      .from(userProfiles)
      .where(eq(userProfiles.userId, userId));
    return rows[0] || null;
  } catch (error) {
    console.error('Database error in getUserProfile:', error);
    throw new Error('Failed to load user profile.', { cause: error });
  }
}

export interface UserProfilePatch {
  themeMode?: string;
  colorTheme?: string;
  accentColor?: string;
  fontSize?: string;
  bookmarksJson?: string;
  recentOrgansJson?: string;
  searchHistoryJson?: string;
  habitsProgressJson?: string;
  academyProgressJson?: string;
  quizScoresJson?: string;
}

export async function upsertUserProfile(userId: number, patch: UserProfilePatch) {
  try {
    const existing = await getUserProfile(userId);
    if (!existing) {
      const inserted = await db
        .insert(userProfiles)
        .values({
          userId,
          ...patch,
          updatedAt: new Date(),
        })
        .returning();
      return inserted[0];
    }

    const updated = await db
      .update(userProfiles)
      .set({
        ...patch,
        updatedAt: new Date(),
      })
      .where(eq(userProfiles.userId, userId))
      .returning();
    return updated[0];
  } catch (error) {
    console.error('Database error in upsertUserProfile:', error);
    throw new Error('Failed to save user learning progress.', { cause: error });
  }
}

export async function getAllSiteSettings() {
  try {
    return await db.select().from(siteSettings);
  } catch (error) {
    console.error('Database error in getAllSiteSettings:', error);
    throw new Error('Failed to fetch site settings.', { cause: error });
  }
}

export async function upsertSiteSetting(key: string, valueJson: string, updatedBy: string) {
  try {
    const result = await db
      .insert(siteSettings)
      .values({
        key,
        valueJson,
        updatedBy,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: siteSettings.key,
        set: {
          valueJson,
          updatedBy,
          updatedAt: new Date(),
        },
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Database error in upsertSiteSetting:', error);
    throw new Error('Failed to update site setting.', { cause: error });
  }
}

export async function getAllCustomContent() {
  try {
    return await db.select().from(customContent);
  } catch (error) {
    console.error('Database error in getAllCustomContent:', error);
    throw new Error('Failed to fetch custom content.', { cause: error });
  }
}

export async function upsertCustomContent(params: {
  contentType: string;
  slug: string;
  title: string;
  dataJson: string;
  createdBy: string;
}) {
  try {
    const result = await db
      .insert(customContent)
      .values({
        ...params,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: customContent.slug,
        set: {
          contentType: params.contentType,
          title: params.title,
          dataJson: params.dataJson,
          createdBy: params.createdBy,
          updatedAt: new Date(),
        },
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Database error in upsertCustomContent:', error);
    throw new Error('Failed to save content entry.', { cause: error });
  }
}

export async function deleteCustomContentBySlug(slug: string) {
  try {
    const deleted = await db
      .delete(customContent)
      .where(eq(customContent.slug, slug))
      .returning();
    return deleted[0] || null;
  } catch (error) {
    console.error('Database error in deleteCustomContentBySlug:', error);
    throw new Error('Failed to delete content entry.', { cause: error });
  }
}

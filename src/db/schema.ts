import { relations } from 'drizzle-orm';
import { pgTable, serial, text, timestamp, integer } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name').default(''),
  role: text('role').notNull().default('student'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const userProfiles = pgTable('user_profiles', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id)
    .notNull()
    .unique(),
  themeMode: text('theme_mode').notNull().default('dark'),
  colorTheme: text('color_theme').notNull().default('obsidian'),
  accentColor: text('accent_color').notNull().default('#06B6D4'),
  fontSize: text('font_size').notNull().default('base'),
  bookmarksJson: text('bookmarks_json').notNull().default('[]'),
  recentOrgansJson: text('recent_organs_json').notNull().default('[]'),
  searchHistoryJson: text('search_history_json').notNull().default('[]'),
  habitsProgressJson: text('habits_progress_json').notNull().default('{}'),
  academyProgressJson: text('academy_progress_json').notNull().default('{}'),
  quizScoresJson: text('quiz_scores_json').notNull().default('{}'),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const siteSettings = pgTable('site_settings', {
  id: serial('id').primaryKey(),
  key: text('key').notNull().unique(),
  valueJson: text('value_json').notNull(),
  updatedBy: text('updated_by').default('system'),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const customContent = pgTable('custom_content', {
  id: serial('id').primaryKey(),
  contentType: text('content_type').notNull(), // 'organ_override' | 'video' | 'article' | 'image'
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  dataJson: text('data_json').notNull(),
  createdBy: text('created_by').default('admin'),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const usersRelations = relations(users, ({ one }) => ({
  profile: one(userProfiles, {
    fields: [users.id],
    references: [userProfiles.userId],
  }),
}));

export const userProfilesRelations = relations(userProfiles, ({ one }) => ({
  user: one(users, {
    fields: [userProfiles.userId],
    references: [users.id],
  }),
}));

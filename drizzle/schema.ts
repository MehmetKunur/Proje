import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// Biomedical devices database
export const devices = mysqlTable('devices', {
  id: int('id').autoincrement().primaryKey(),
  name: varchar('name', { length: 255 }).notNull(), // Device name (e.g., "ECG Monitor Pro-3000")
  modelNumber: varchar('modelNumber', { length: 255 }).notNull().unique(), // Model identifier
  category: varchar('category', { length: 100 }).notNull(), // Category (e.g., "Monitoring", "Imaging", "Diagnostic")
  manufacturer: varchar('manufacturer', { length: 255 }).notNull(), // Manufacturer name
  manufacturerCountry: varchar('manufacturerCountry', { length: 100 }), // Country of origin
  manufacturerWebsite: varchar('manufacturerWebsite', { length: 500 }), // Official website
  
  // Technical specifications
  description: text('description'), // General description
  visualDescription: text('visualDescription'), // Visual features for image recognition (color, shape, size, distinctive features)
  technicalSpecs: text('technicalSpecs'), // JSON string with detailed specs
  
  // Usage information
  usageAreas: text('usageAreas'), // JSON array of usage areas
  userProfiles: text('userProfiles'), // JSON array (Doctor, Nurse, Technician, etc.)
  
  // Maintenance and safety
  maintenanceIntervals: text('maintenanceIntervals'), // JSON with maintenance schedule
  calibrationRequirements: text('calibrationRequirements'), // Calibration info
  safetyWarnings: text('safetyWarnings'), // JSON array of critical safety warnings
  commonIssues: text('commonIssues'), // JSON array of troubleshooting info
  
  // Documentation
  userManualUrl: varchar('userManualUrl', { length: 500 }), // Link to official manual
  trainingResourcesUrl: varchar('trainingResourcesUrl', { length: 500 }), // Training materials
  
  // Image and metadata
  imageUrl: varchar('imageUrl', { length: 500 }), // Reference image URL
  imageKey: varchar('imageKey', { length: 255 }), // S3 key for reference image
  
  // System metadata
  createdAt: timestamp('createdAt').defaultNow().notNull(),
  updatedAt: timestamp('updatedAt').defaultNow().onUpdateNow().notNull(),
});

export type Device = typeof devices.$inferSelect;
export type InsertDevice = typeof devices.$inferInsert;

// User analysis history - tracks device identifications
export const analysisHistory = mysqlTable('analysisHistory', {
  id: int('id').autoincrement().primaryKey(),
  userId: int('userId').notNull().references(() => users.id, { onDelete: 'cascade' }),
  deviceId: int('deviceId').references(() => devices.id, { onDelete: 'set null' }),
  
  // Upload and analysis metadata
  uploadedImageUrl: varchar('uploadedImageUrl', { length: 500 }).notNull(), // User's uploaded image
  uploadedImageKey: varchar('uploadedImageKey', { length: 255 }).notNull(), // S3 key
  
  // Analysis results
  detectedDeviceName: varchar('detectedDeviceName', { length: 255 }), // AI-detected device name
  detectionConfidence: int('detectionConfidence'), // Confidence percentage (0-100)
  analysisDetails: text('analysisDetails'), // JSON with detailed AI analysis
  
  // Timestamps
  analyzedAt: timestamp('analyzedAt').defaultNow().notNull(),
  createdAt: timestamp('createdAt').defaultNow().notNull(),
});

export type AnalysisHistory = typeof analysisHistory.$inferSelect;
export type InsertAnalysisHistory = typeof analysisHistory.$inferInsert;

// Saved devices - users can bookmark/save devices for later reference
export const savedDevices = mysqlTable('savedDevices', {
  id: int('id').autoincrement().primaryKey(),
  userId: int('userId').notNull().references(() => users.id, { onDelete: 'cascade' }),
  deviceId: int('deviceId').notNull().references(() => devices.id, { onDelete: 'cascade' }),
  savedAt: timestamp('savedAt').defaultNow().notNull(),
});

export type SavedDevice = typeof savedDevices.$inferSelect;
export type InsertSavedDevice = typeof savedDevices.$inferInsert;

// Chat conversation history
export const chatMessages = mysqlTable('chatMessages', {
  id: int('id').autoincrement().primaryKey(),
  userId: int('userId').notNull().references(() => users.id, { onDelete: 'cascade' }),
  userMessage: text('userMessage').notNull(),
  aiResponse: text('aiResponse').notNull(),
  imageUrl: varchar('imageUrl', { length: 500 }),
  imageKey: varchar('imageKey', { length: 255 }),
  deviceContext: varchar('deviceContext', { length: 255 }),
  topicContext: varchar('topicContext', { length: 255 }),
  createdAt: timestamp('createdAt').defaultNow().notNull(),
});

export type ChatMessage = typeof chatMessages.$inferSelect;
export type InsertChatMessage = typeof chatMessages.$inferInsert;
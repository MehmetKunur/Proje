import { eq, or, like, desc, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, devices, analysisHistory, savedDevices, chatMessages } from "../drizzle/schema";
import { ENV } from './_core/env';

// Remove duplicate import at the end of file if it exists

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Device queries
export async function getDeviceByModelNumber(modelNumber: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(devices)
    .where(eq(devices.modelNumber, modelNumber))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function searchDevices(query: string) {
  const db = await getDb();
  if (!db) return [];

  // Search in device name, model number, and category
  const result = await db
    .select()
    .from(devices)
    .where(
      or(
        like(devices.name, `%${query}%`),
        like(devices.modelNumber, `%${query}%`),
        like(devices.category, `%${query}%`),
        like(devices.manufacturer, `%${query}%`)
      )
    )
    .limit(20);

  return result;
}

export async function getAllDevices(limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(devices).limit(limit).offset(offset);
}

export async function getDeviceById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(devices).where(eq(devices.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// Analysis history queries
export async function saveAnalysisHistory(
  userId: number,
  uploadedImageUrl: string,
  uploadedImageKey: string,
  detectedDeviceName: string | null,
  detectionConfidence: number | null,
  deviceId: number | null,
  analysisDetails: string | null
) {
  const db = await getDb();
  if (!db) return null;

  const result = await db.insert(analysisHistory).values({
    userId,
    uploadedImageUrl,
    uploadedImageKey,
    detectedDeviceName,
    detectionConfidence,
    deviceId,
    analysisDetails,
  });

  return result;
}

export async function getUserAnalysisHistory(userId: number, limit = 20) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(analysisHistory)
    .where(eq(analysisHistory.userId, userId))
    .orderBy(desc(analysisHistory.createdAt))
    .limit(limit);
}

// Saved devices queries
export async function saveDeviceForUser(userId: number, deviceId: number) {
  const db = await getDb();
  if (!db) return null;

  return await db.insert(savedDevices).values({ userId, deviceId });
}

export async function getUserSavedDevices(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(savedDevices)
    .where(eq(savedDevices.userId, userId))
    .orderBy(desc(savedDevices.savedAt));
}

export async function removeSavedDevice(userId: number, deviceId: number) {
  const db = await getDb();
  if (!db) return null;

  return await db
    .delete(savedDevices)
    .where(and(eq(savedDevices.userId, userId), eq(savedDevices.deviceId, deviceId)));
}


// Chat message queries
export async function saveChatMessage(
  userId: number,
  userMessage: string,
  aiResponse: string,
  imageUrl?: string,
  imageKey?: string,
  deviceContext?: string,
  topicContext?: string
) {
  const db = await getDb();
  if (!db) return null;

  return await db.insert(chatMessages).values({
    userId,
    userMessage,
    aiResponse,
    imageUrl,
    imageKey,
    deviceContext,
    topicContext,
  });
}

export async function getUserChatHistory(userId: number, limit = 50) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(chatMessages)
    .where(eq(chatMessages.userId, userId))
    .orderBy(desc(chatMessages.createdAt))
    .limit(limit);
}

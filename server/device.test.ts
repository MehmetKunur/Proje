import { describe, expect, it, beforeAll } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
import type { User } from "../drizzle/schema";

// Mock user for testing
const mockUser: User = {
  id: 1,
  openId: "test-user-123",
  email: "test@example.com",
  name: "Test User",
  loginMethod: "manus",
  role: "user",
  createdAt: new Date(),
  updatedAt: new Date(),
  lastSignedIn: new Date(),
};

function createMockContext(user: User | null = mockUser): TrpcContext {
  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

describe("Device Router", () => {
  let caller: ReturnType<typeof appRouter.createCaller>;

  beforeAll(() => {
    const ctx = createMockContext();
    caller = appRouter.createCaller(ctx);
  });

  describe("device.search", () => {
    it("should search for devices by name", async () => {
      const results = await caller.device.search({ query: "ECG" });
      expect(Array.isArray(results)).toBe(true);
      expect(results.length).toBeGreaterThan(0);
      expect(results[0]).toHaveProperty("name");
      expect(results[0]).toHaveProperty("modelNumber");
    });

    it("should search for devices by manufacturer", async () => {
      const results = await caller.device.search({ query: "Philips" });
      expect(Array.isArray(results)).toBe(true);
      if (results.length > 0) {
        expect(results[0].manufacturer).toContain("Philips");
      }
    });

    it("should return empty array for non-existent device", async () => {
      const results = await caller.device.search({ query: "NonExistentDevice123456" });
      expect(Array.isArray(results)).toBe(true);
    });
  });

  describe("device.getDetails", () => {
    it("should get device details by ID", async () => {
      // First, search to get a valid device ID
      const searchResults = await caller.device.search({ query: "ECG" });
      if (searchResults.length > 0) {
        const deviceId = searchResults[0].id;
        const device = await caller.device.getDetails({ deviceId });

        expect(device).toBeDefined();
        expect(device).toHaveProperty("name");
        expect(device).toHaveProperty("modelNumber");
        expect(device).toHaveProperty("category");
        expect(device).toHaveProperty("manufacturer");
        expect(device).toHaveProperty("description");
      }
    });

    it("should throw error for non-existent device", async () => {
      try {
        await caller.device.getDetails({ deviceId: 999999 });
        expect.fail("Should have thrown an error");
      } catch (error: any) {
        expect(error.code).toBe("NOT_FOUND");
      }
    });

    it("should parse JSON fields correctly", async () => {
      const searchResults = await caller.device.search({ query: "Monitor" });
      if (searchResults.length > 0) {
        const device = await caller.device.getDetails({ deviceId: searchResults[0].id });

        if (device.technicalSpecs) {
          expect(typeof device.technicalSpecs).toBe("object");
        }
        if (device.usageAreas) {
          expect(Array.isArray(device.usageAreas)).toBe(true);
        }
        if (device.safetyWarnings) {
          expect(Array.isArray(device.safetyWarnings)).toBe(true);
        }
      }
    });
  });

  describe("device.saveDevice (protected)", () => {
    it("should save device for authenticated user", async () => {
      const ctx = createMockContext(mockUser);
      const protectedCaller = appRouter.createCaller(ctx);

      // First get a device ID
      const searchResults = await protectedCaller.device.search({ query: "ECG" });
      if (searchResults.length > 0) {
        const result = await protectedCaller.device.saveDevice({
          deviceId: searchResults[0].id,
        });
        expect(result).toHaveProperty("success");
        expect(result.success).toBe(true);
      }
    });

    it("should throw error for unauthenticated user", async () => {
      const ctx = createMockContext(null);
      const unprotectedCaller = appRouter.createCaller(ctx);

      try {
        await unprotectedCaller.device.saveDevice({ deviceId: 1 });
        expect.fail("Should have thrown an error");
      } catch (error: any) {
        expect(error.code).toBe("UNAUTHORIZED");
      }
    });
  });

  describe("device.getSaved (protected)", () => {
    it("should get saved devices for authenticated user", async () => {
      const ctx = createMockContext(mockUser);
      const protectedCaller = appRouter.createCaller(ctx);

      const saved = await protectedCaller.device.getSaved();
      expect(Array.isArray(saved)).toBe(true);
    });

    it("should throw error for unauthenticated user", async () => {
      const ctx = createMockContext(null);
      const unprotectedCaller = appRouter.createCaller(ctx);

      try {
        await unprotectedCaller.device.getSaved();
        expect.fail("Should have thrown an error");
      } catch (error: any) {
        expect(error.code).toBe("UNAUTHORIZED");
      }
    });
  });

  describe("device.getHistory (protected)", () => {
    it("should get analysis history for authenticated user", async () => {
      const ctx = createMockContext(mockUser);
      const protectedCaller = appRouter.createCaller(ctx);

      const history = await protectedCaller.device.getHistory({ limit: 10 });
      expect(Array.isArray(history)).toBe(true);
    });

    it("should throw error for unauthenticated user", async () => {
      const ctx = createMockContext(null);
      const unprotectedCaller = appRouter.createCaller(ctx);

      try {
        await unprotectedCaller.device.getHistory({ limit: 10 });
        expect.fail("Should have thrown an error");
      } catch (error: any) {
        expect(error.code).toBe("UNAUTHORIZED");
      }
    });
  });
});

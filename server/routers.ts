import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import {
  analyzeDeviceImage,
  getDeviceDetails,
} from "./deviceAnalysis";
import {
  searchDevices,
  getUserAnalysisHistory,
  saveDeviceForUser,
  getUserSavedDevices,
  removeSavedDevice,
  saveAnalysisHistory,
  saveChatMessage,
  getUserChatHistory,
} from "./db";
import { handleChatMessage, searchRelatedDevices } from "./chatHandler";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  device: router({
    // Analyze uploaded device image
    analyze: protectedProcedure
      .input(z.object({ imageUrl: z.string().url(), imageFileName: z.string() }))
      .mutation(async ({ input, ctx }) => {
        // In production, you would download the image from imageUrl and process it
        // For now, we'll use the URL directly for LLM analysis
        const analysis = await analyzeDeviceImage(input.imageUrl);

        if (!analysis.success) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: analysis.error || "Failed to analyze image",
          });
        }

        // Save analysis to history
        await saveAnalysisHistory(
          ctx.user.id,
          input.imageUrl,
          input.imageFileName,
          analysis.result?.detectedDeviceName || null,
          analysis.result?.confidence || null,
          analysis.result?.matchedDeviceId || null,
          JSON.stringify(analysis.result || {})
        );

        return analysis.result;
      }),

    // Get device details
    getDetails: publicProcedure
      .input(z.object({ deviceId: z.number() }))
      .query(async ({ input }) => {
        const device = await getDeviceDetails(input.deviceId);
        if (!device) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Device not found",
          });
        }
        return device;
      }),

    // Search devices
    search: publicProcedure
      .input(z.object({ query: z.string().min(1) }))
      .query(async ({ input }) => {
        return await searchDevices(input.query);
      }),

    // Get user analysis history
    getHistory: protectedProcedure
      .input(z.object({ limit: z.number().default(20) }))
      .query(async ({ input, ctx }) => {
        return await getUserAnalysisHistory(ctx.user.id, input.limit);
      }),

    // Save device to favorites
    saveDevice: protectedProcedure
      .input(z.object({ deviceId: z.number() }))
      .mutation(async ({ input, ctx }) => {
        await saveDeviceForUser(ctx.user.id, input.deviceId);
        return { success: true };
      }),

    // Get saved devices
    getSaved: protectedProcedure.query(async ({ ctx }) => {
      return await getUserSavedDevices(ctx.user.id);
    }),

    // Remove saved device
    removeSaved: protectedProcedure
      .input(z.object({ deviceId: z.number() }))
      .mutation(async ({ input, ctx }) => {
        await removeSavedDevice(ctx.user.id, input.deviceId);
        return { success: true };
      }),
  }),

  chat: router({
    sendMessage: protectedProcedure
      .input(
        z.object({
          message: z.string().min(1),
          imageUrl: z.string().url().optional(),
          imageKey: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const chatResponse = await handleChatMessage(
          input.message,
          input.imageUrl
        );

        if (!chatResponse.success) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: chatResponse.error || "Failed to process message",
          });
        }

        await saveChatMessage(
          ctx.user.id,
          input.message,
          chatResponse.response || "",
          input.imageUrl,
          input.imageKey,
          chatResponse.deviceContext,
          chatResponse.topicContext
        );

        return {
          response: chatResponse.response,
          deviceContext: chatResponse.deviceContext,
          topicContext: chatResponse.topicContext,
        };
      }),

    getHistory: protectedProcedure
      .input(z.object({ limit: z.number().default(50) }))
      .query(async ({ input, ctx }) => {
        return await getUserChatHistory(ctx.user.id, input.limit);
      }),

    searchDevices: publicProcedure
      .input(z.object({ query: z.string().min(1) }))
      .query(async ({ input }) => {
        return await searchRelatedDevices(input.query);
      }),
  }),
});

export type AppRouter = typeof appRouter;

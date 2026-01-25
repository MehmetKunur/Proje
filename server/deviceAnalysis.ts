/**
 * Device Analysis Module
 * Handles AI-based device identification and analysis
 */

import { invokeLLM } from "./_core/llm";
import { storagePut, storageGet } from "./storage";
import {
  getDeviceByModelNumber,
  searchDevices,
  saveAnalysisHistory,
  getDeviceById,
} from "./db";

interface DeviceAnalysisResult {
  detectedDeviceName: string;
  modelNumber: string | null;
  confidence: number; // 0-100
  category: string;
  description: string;
  matchedDeviceId: number | null;
}

interface AnalysisResponse {
  success: boolean;
  result?: DeviceAnalysisResult;
  error?: string;
}

/**
 * Analyze an image to detect biomedical device
 * Uses LLM vision capabilities to identify the device
 */
export async function analyzeDeviceImage(
  imageUrl: string
): Promise<AnalysisResponse> {
  try {
    // Call LLM with vision capability to analyze the image
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: `You are an expert biomedical engineer and medical device specialist. 
          Your task is to identify biomedical devices from images and provide accurate information.
          Analyze the image and identify the device. Respond in JSON format with these fields:
          - deviceName: The name of the device (e.g., "ECG Monitor", "Blood Pressure Monitor")
          - modelNumber: The model number if visible (or null)
          - confidence: Your confidence level 0-100
          - category: Device category (e.g., "Monitoring", "Imaging", "Diagnostic", "Surgical", "Laboratory")
          - description: Brief description of what you see and how you identified it
          
          If you cannot identify the device, set confidence to 0 and provide your best guess.`,
        },
        {
          role: "user",
          content: `Image URL: ${imageUrl}\n\nPlease analyze this biomedical device image and identify it. Provide your response in JSON format.`,
        },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "device_analysis",
          strict: true,
          schema: {
            type: "object",
            properties: {
              deviceName: {
                type: "string",
                description: "Name of the detected device",
              },
              modelNumber: {
                type: ["string", "null"],
                description: "Model number if visible",
              },
              confidence: {
                type: "integer",
                description: "Confidence level 0-100",
                minimum: 0,
                maximum: 100,
              },
              category: {
                type: "string",
                description: "Device category",
              },
              description: {
                type: "string",
                description: "Analysis description",
              },
            },
            required: [
              "deviceName",
              "confidence",
              "category",
              "description",
            ],
            additionalProperties: false,
          },
        },
      },
    });

    // Parse the LLM response
    const content = response.choices[0]?.message.content;
    if (!content) {
      return {
        success: false,
        error: "Failed to analyze image",
      };
    }

    const contentString = typeof content === 'string' ? content : JSON.stringify(content);
    const analysisData = JSON.parse(contentString);

    // Try to find matching device in database
    let matchedDeviceId: number | null = null;

    // First try to match by model number
    if (analysisData.modelNumber) {
      const deviceByModel = await getDeviceByModelNumber(
        analysisData.modelNumber
      );
      if (deviceByModel) {
        matchedDeviceId = deviceByModel.id;
      }
    }

    // If no match by model, try to search by device name
    if (!matchedDeviceId && analysisData.deviceName) {
      const searchResults = await searchDevices(analysisData.deviceName);
      if (searchResults.length > 0) {
        matchedDeviceId = searchResults[0].id;
      }
    }

    const result: DeviceAnalysisResult = {
      detectedDeviceName: analysisData.deviceName,
      modelNumber: analysisData.modelNumber || null,
      confidence: analysisData.confidence,
      category: analysisData.category,
      description: analysisData.description,
      matchedDeviceId,
    };

    return {
      success: true,
      result,
    };
  } catch (error) {
    console.error("[Device Analysis] Error analyzing image:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

/**
 * Process user upload: save image to S3 and analyze it
 */
export async function processDeviceUpload(
  userId: number,
  imageBuffer: Buffer,
  imageFileName: string
): Promise<{
  success: boolean;
  imageUrl?: string;
  imageKey?: string;
  analysis?: AnalysisResponse;
  error?: string;
}> {
  try {
    // Generate unique key for S3
    const timestamp = Date.now();
    const randomSuffix = Math.random().toString(36).substring(7);
    const fileKey = `uploads/users/${userId}/devices/${timestamp}-${randomSuffix}-${imageFileName}`;

    // Upload to S3
    const uploadResult = await storagePut(fileKey, imageBuffer, "image/jpeg");

    if (!uploadResult || !uploadResult.url) {
      return {
        success: false,
        error: "Failed to upload image to storage",
      };
    }

    // Analyze the uploaded image
    const analysis = await analyzeDeviceImage(uploadResult.url);

    return {
      success: true,
      imageUrl: uploadResult.url,
      imageKey: fileKey,
      analysis,
    };
  } catch (error) {
    console.error("[Device Upload] Error processing upload:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

/**
 * Get detailed device information
 */
export async function getDeviceDetails(deviceId: number) {
  const device = await getDeviceById(deviceId);

  if (!device) {
    return null;
  }

  // Parse JSON fields
  const parsedDevice = {
    ...device,
    technicalSpecs: device.technicalSpecs
      ? JSON.parse(device.technicalSpecs)
      : null,
    usageAreas: device.usageAreas ? JSON.parse(device.usageAreas) : [],
    userProfiles: device.userProfiles ? JSON.parse(device.userProfiles) : [],
    maintenanceIntervals: device.maintenanceIntervals
      ? JSON.parse(device.maintenanceIntervals)
      : null,
    calibrationRequirements: device.calibrationRequirements
      ? JSON.parse(device.calibrationRequirements)
      : null,
    safetyWarnings: device.safetyWarnings
      ? JSON.parse(device.safetyWarnings)
      : [],
    commonIssues: device.commonIssues ? JSON.parse(device.commonIssues) : [],
  };

  return parsedDevice;
}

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
          content: `You are an expert biomedical engineer specializing in medical device visual identification.
Your task is to identify biomedical devices from images using visual characteristics.

VISUAL IDENTIFICATION GUIDE:
- MRI Scanners: Large cylindrical machines with bore openings, white color, patient table extends from machine
- CT Scanners: Large gantry with circular opening, patient table, flat-panel detectors
- Ultrasound: Portable cart with display screen, probe cables, transducers
- ECG Monitor: Compact device with display screen, 12-lead system
- Patient Monitor: Large display screen, multiple parameter modules
- Blood Pressure Monitor: Small handheld or arm-cuff device with digital display
- Pulse Oximeter: Handheld device with finger clip probe
- Ventilator: Large cabinet with display screen, control panel
- Infusion Pump: Compact device with digital display, tubing connections
- Defibrillator: Portable device with handle, LED display, electrode pads
- Laboratory Analyzer: Large automated system with reagent carousel, display screen
- Surgical Equipment: Operating lights, electrosurgical units, surgical microscopes

Analyze the image carefully and identify the device. Respond in JSON format.`,
        },
        {
          role: "user",
          content: [
            {
              type: "image_url",
              image_url: {
                url: imageUrl,
              },
            },
            {
              type: "text",
              text: "Please analyze this biomedical device image and identify it. Provide your response in JSON format with: deviceName, modelNumber (or null), confidence (0-100), category, description.",
            },
          ],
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
    if (!response || !response.choices || response.choices.length === 0) {
      return {
        success: false,
        error: "Failed to get response from AI",
      };
    }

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

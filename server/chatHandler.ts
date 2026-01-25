/**
 * Chat Handler Module
 * Handles text and image-based conversations with AI about biomedical devices
 */

import { invokeLLM } from "./_core/llm";
import { searchDevices, getDeviceById } from "./db";

interface ChatResponse {
  success: boolean;
  response?: string;
  deviceContext?: string;
  topicContext?: string;
  error?: string;
}

/**
 * Process chat message with optional image
 * User can ask questions about biomedical devices with or without images
 */
export async function handleChatMessage(
  userMessage: string,
  imageUrl?: string
): Promise<ChatResponse> {
  try {
    // Build the system prompt
    const systemPrompt = `You are an expert biomedical engineer and medical device specialist assistant. 
    You help students and professionals learn about biomedical devices.
    
    Your capabilities:
    1. Answer questions about biomedical devices (types, uses, specifications, safety)
    2. Identify devices from images and provide detailed information
    3. Explain technical concepts in simple, understandable language
    4. Provide safety warnings and maintenance information
    5. Suggest troubleshooting solutions
    
    Always respond in Turkish. Be helpful, accurate, and educational.
    If you don't know something, say so honestly.`;

    // Build the user message content
    let messageContent: any = userMessage;

    if (imageUrl) {
      // If image is provided, include it in the message
      messageContent = [
        {
          type: "image_url" as const,
          image_url: {
            url: imageUrl,
            detail: "high" as const,
          },
        },
        {
          type: "text" as const,
          text: userMessage,
        },
      ];
    }

    // Call LLM with the message
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: systemPrompt,
        },
        {
          role: "user",
          content: messageContent as any,
        },
      ],
    });

    const aiResponse = response.choices[0]?.message.content;
    if (!aiResponse) {
      return {
        success: false,
        error: "Failed to get response from AI",
      };
    }

    // Extract context from the conversation
    const responseString = typeof aiResponse === 'string' ? aiResponse : JSON.stringify(aiResponse);
    const deviceContext = extractDeviceContext(userMessage, responseString);
    const topicContext = extractTopicContext(userMessage);

    return {
      success: true,
      response: responseString,
      deviceContext,
      topicContext,
    };
  } catch (error) {
    console.error("[Chat Handler] Error processing message:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

/**
 * Extract device context from the conversation
 */
function extractDeviceContext(userMessage: string, aiResponse: string): string | undefined {
  // Look for device names in the conversation
  const commonDevices = [
    "ECG",
    "Monitor",
    "Ultrason",
    "Ultrasound",
    "Tansiyon",
    "Blood Pressure",
    "Pulse Oximeter",
    "Oksijen",
    "EEG",
    "Ventilator",
    "Defibrilatör",
    "Pompa",
    "Infüzyon",
  ];

  const combined = (userMessage + " " + aiResponse).toLowerCase();

  for (const device of commonDevices) {
    if (combined.includes(device.toLowerCase())) {
      return device;
    }
  }

  return undefined;
}

/**
 * Extract topic context from the user message
 */
function extractTopicContext(userMessage: string): string | undefined {
  const topics = {
    "nasıl kullanılır": "Usage",
    "how to use": "Usage",
    "teknik özellikler": "Technical Specs",
    "specifications": "Technical Specs",
    "güvenlik": "Safety",
    "safety": "Safety",
    "uyarı": "Safety",
    "warning": "Safety",
    "bakım": "Maintenance",
    "maintenance": "Maintenance",
    "sorun": "Troubleshooting",
    "problem": "Troubleshooting",
    "hata": "Troubleshooting",
    "error": "Troubleshooting",
    "nedir": "Information",
    "what is": "Information",
    "tanı": "Diagnosis",
    "identification": "Diagnosis",
  };

  const lowerMessage = userMessage.toLowerCase();

  for (const [keyword, topic] of Object.entries(topics)) {
    if (lowerMessage.includes(keyword)) {
      return topic;
    }
  }

  return "General Question";
}

/**
 * Search for related devices based on user query
 */
export async function searchRelatedDevices(query: string) {
  try {
    const results = await searchDevices(query);
    return results.slice(0, 5); // Return top 5 results
  } catch (error) {
    console.error("[Chat Handler] Error searching devices:", error);
    return [];
  }
}

import { invokeLLM } from "./server/_core/llm";

async function testLLM() {
  console.log("Testing LLM API...");
  
  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: "You are a helpful assistant.",
        },
        {
          role: "user",
          content: "Say hello",
        },
      ],
    });

    console.log("✓ LLM Response received");
    console.log("Response keys:", Object.keys(response));
    console.log("Has choices:", !!response.choices);
    console.log("Choices length:", response.choices?.length);
  } catch (error) {
    console.error("✗ LLM Error:", error instanceof Error ? error.message : String(error));
  }
}

testLLM();

import { invokeLLM } from "./server/_core/llm.ts";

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

    console.log("LLM Response:", JSON.stringify(response, null, 2));
  } catch (error) {
    console.error("LLM Error:", error.message);
  }
}

testLLM();

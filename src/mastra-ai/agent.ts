import { tools } from "@/tools";
import { Agent } from "@mastra/core";
import { ollama } from "ai-sdk-ollama";

export const agent = (instructions: string) => {
  return new Agent({
    id: "testAgent",
    name: "Test Agent",
    instructions: instructions,
    model: ollama("llama3.2:latest"),
    tools: tools,
  });
};

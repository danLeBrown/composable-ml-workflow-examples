import { generateText, ollama, ToolLoopAgent } from "ai-sdk-ollama";
import { tools } from "../tools";
import { Output, tool, ToolSet } from "ai";
import { z } from "zod";

export type AgentOptions = {
  /** Force the model to call at least one tool when set to 'required'. Use for demos where you want to see tool usage. */
  toolChoice?: "auto" | "none" | "required";
};

const llmWithPrompt = async (systemPrompt: string, prompt: string) => {
  return await generateText({
    model: "ollama/llama3.2:latest",
    system: systemPrompt,
    prompt: prompt,
  });
};

export const agent = async (
  instructions: string,
  outputSchema: z.ZodSchema,
  options?: AgentOptions
) => {
  try {
    return await new ToolLoopAgent({
      model: ollama("llama3.2:latest"),
      instructions,
      output: Output.object({
        schema: outputSchema,
      }),
      tools: tools,
      ...(options?.toolChoice && { toolChoice: options.toolChoice }),
    });
  } catch (error) {
    console.error(error);
    return null;
  }
};

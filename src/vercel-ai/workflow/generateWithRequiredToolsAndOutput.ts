import { generateText } from "ai-sdk-ollama";
import { Output, stepCountIs } from "ai";
import type { LanguageModel } from "ai";
import type { ToolSet } from "ai";
import type { GenerateTextResult } from "ai";
import { z } from "zod";

export type TwoPhaseOptions<TOOLS extends ToolSet> = {
  model: LanguageModel;
  system: string;
  prompt: string;
  tools: TOOLS;
  outputSchema: z.ZodSchema;
  stopWhen?: Parameters<typeof generateText>[0]["stopWhen"];
};

/**
 * Composable workflow: guaranteed tool calling + structured output.
 *
 * The AI SDK does not support toolChoice: 'required' and output schema in one call,
 * so we run two phases:
 * 1. Run with tools + toolChoice: 'required' (no output schema). Tools are executed.
 * 2. Run with output schema and tool results in the prompt so the model fills the schema.
 *
 * Use this when you need both:
 * - Tools to be called (e.g. DB, APIs),
 * - A typed schema for the final response.
 */
export async function generateWithRequiredToolsAndOutput<TOOLS extends ToolSet>(
  options: TwoPhaseOptions<TOOLS>
): Promise<{
  output: unknown;
  text: string;
  steps: GenerateTextResult<ToolSet, never>["steps"];
  toolCalls: GenerateTextResult<TOOLS, never>["toolCalls"];
  toolResults: GenerateTextResult<TOOLS, never>["toolResults"];
}> {
  const {
    model,
    system,
    prompt,
    tools,
    outputSchema,
    stopWhen = stepCountIs(5),
  } = options;

  // Phase 1: force tool use, no structured output
  const toolResult = await generateText({
    model,
    system,
    prompt,
    tools,
    toolChoice: "required",
    stopWhen,
  });

  const steps = toolResult.steps ?? [];
  const toolCalls = toolResult.toolCalls ?? [];
  const toolResults = toolResult.toolResults ?? [];

  // Build context from tool results for phase 2
  const toolContext =
    toolCalls.length > 0 && toolResults.length > 0
      ? toolCalls
          .map((tc, i) => {
            const tr = toolResults[i] as { output?: unknown; result?: unknown } | undefined;
            const value = tr?.output ?? tr?.result ?? tr;
            return `${tc.toolName}: ${JSON.stringify(value)}`;
          })
          .join("\n")
      : "";

  // Phase 2: structured output with tool results in context (no tools)
  const structuredResult = await generateText({
    model,
    system: `${system}\n\nUse the following tool results to fill the required output format. Do not invent data.`,
    prompt: toolContext
      ? `${prompt}\n\nTool results:\n${toolContext}\n\nProvide your response in the required structured format.`
      : prompt,
    output: Output.object({ schema: outputSchema }),
  });

  return {
    output: structuredResult.output,
    text: structuredResult.text,
    steps,
    toolCalls,
    toolResults,
  };
}

/**
 * Test: structured output + tool calling with Mastra.
 * Run: pnpm run cli mastra-ai tool-calling-structured-output-test
 */
import { agent } from "../agent";
import { z } from "zod";

async function main() {
  const agentInstance = agent("You are a helpful math tutor. Use the divide tool to compute 169 / 13, then return the result in the required format.");

  const output = await agentInstance.generate(
    "Divide 169 by 13. Use the divide tool and return the result in the required structured format.",
    {
      toolChoice: "required",
      maxSteps: 5,
      structuredOutput: {
        schema: z.object({ result: z.coerce.number() }),
      },
    }
  );

  console.log("--- Structured output + tool calling test ---");
  console.log("Steps count:", output.steps?.length ?? 0);
  const stepsWithToolCalls = output.steps?.filter((s) => (s.toolCalls?.length ?? 0) > 0) ?? [];
  console.log("Steps that had tool calls:", stepsWithToolCalls.length);
  console.log("Result (object):", output.object);
  console.log("Result (text):", output.text);
  if (stepsWithToolCalls.length === 0) {
    console.log("\n⚠️ No tool calls observed — model may have satisfied the schema without calling tools (same issue as Vercel AI SDK).");
  } else {
    console.log("\n✓ Tool calls observed — Mastra/toolChoice may be forcing tool use.");
  }
}

main();

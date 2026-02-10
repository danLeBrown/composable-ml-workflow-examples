import { agent } from "../agent";
import { z } from "zod";

/**
 * Mastra recommendation: use Agent.generate() with toolChoice, maxSteps, and onStepFinish
 * to get steps, reasoning, and tool calls. FullOutput includes steps[], reasoningText, toolCalls, toolResults.
 */
async function main() {
  const agentInstance = agent("You are a helpful math tutor. Use the provided tools to perform calculations. Reply with the numeric result.");

  const output = await agentInstance.generate(
    "Multiply 112 by 13. Use the multiply tool.",
    {
      toolChoice: "required",
      maxSteps: 5,
      onStepFinish: (step) => {
        console.log("\n[onStepFinish] Step completed:", {
          text: step.text?.slice(0, 80),
          toolCallsCount: step.toolCalls?.length ?? 0,
          reasoningText: step.reasoningText?.slice(0, 80),
        });
      },
    }
  );

  // FullOutput has steps, reasoningText, toolCalls, toolResults, text
  console.log("\n--- Steps ---");
  console.log("Steps count:", output.steps?.length ?? 0);
  output.steps?.forEach((step, i) => {
    console.log(`\n--- Step ${i + 1} ---`);
    console.log("Reasoning:", step.reasoningText ?? "(none)");
    console.log("Tool calls:", step.toolCalls?.length ?? 0);
    if (step.toolCalls?.length) {
      step.toolCalls.forEach((tc) => {
        const payload = (tc as { payload?: { name?: string; args?: unknown } })?.payload;
        console.log("  -", payload?.name ?? "tool", payload?.args ?? tc);
      });
    }
    if (step.toolResults?.length) {
      step.toolResults.forEach((tr) => {
        const payload = (tr as { payload?: { result?: unknown } })?.payload;
        console.log("  result:", payload?.result ?? tr);
      });
    }
    console.log("Text:", step.text || "(none)");
  });

  console.log("\n--- Full output summary ---");
  console.log("Reasoning (combined):", output.reasoningText ?? "(none)");
  console.log("Tool calls (last step):", output.toolCalls?.length ?? 0);
  console.log("Result text:", output.text);
}

main();

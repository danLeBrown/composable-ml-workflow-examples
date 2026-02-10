import { generateText, ollama } from "ai-sdk-ollama";
import { stepCountIs } from "ai";
import { tools } from "../../tools";

/**
 * This script uses generateText with toolChoice: 'required' so the model
 * must call a tool. Using ToolLoopAgent with Output.object() can let the
 * model satisfy the schema without calling tools; here we force tool use.
 */
async function main() {
    const result = await generateText({
        model: ollama("llama3.2:latest"),
        system: "You are a helpful math tutor. Use the provided tools to perform calculations. Reply with the numeric result.",
        prompt: "Multiply 112 by 13. Use the multiply tool.",
        tools,
        toolChoice: "required",
        stopWhen: stepCountIs(5),
    });

    console.log("Steps:", result.steps.length);
    result.steps.forEach((step, i) => {
        console.log(`\n--- Step ${i + 1} ---`);
        console.log("Reasoning:", step.reasoningText ?? "(none)");
        console.log("Tool calls:", step.toolCalls?.length ?? 0);
        if (step.toolCalls?.length) {
            step.toolCalls.forEach((tc) =>
                console.log("  -", tc.toolName, (tc as { args?: unknown }).args ?? tc)
            );
        }
        if (step.toolResults?.length) {
            step.toolResults.forEach((tr) =>
                console.log("  result:", (tr as { output?: unknown }).output ?? tr)
            );
        }
        console.log("Text:", step.text || "(none)");
    });

    console.log("\n--- Final result ---");
    console.log("Result text:", result.text);
}

main();
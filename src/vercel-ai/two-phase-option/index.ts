import { generateText, ollama } from "ai-sdk-ollama";
import { stepCountIs } from "ai";
import { tools } from "../../tools";
import { generateWithRequiredToolsAndOutput } from "@/vercel-ai/workflow/generateWithRequiredToolsAndOutput";
import { z } from "zod";

/**
 * This script uses generateText with toolChoice: 'required' so the model
 * must call a tool. Using ToolLoopAgent with Output.object() can let the
 * model satisfy the schema without calling tools; here we force tool use.
 */
async function main() {
    const result = await generateWithRequiredToolsAndOutput({
        model: ollama("llama3.2:latest"),
        system: "You are a helpful math tutor. Use the provided tools to perform calculations. Reply with the numeric result.",
        prompt: "Subtract 13 from 112.",
        tools,
        outputSchema: z.object({
            result: z.coerce.number(),
        }),
        stopWhen: stepCountIs(5),
    });

    console.log("Result:", result.output);
    console.log("\n--- Final result ---");
    console.log("Result text:", result.text);
}

main();
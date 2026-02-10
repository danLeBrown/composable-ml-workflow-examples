import { agent } from "../../agent";
import { z } from "zod";

async function main() {
    const agentInstance = await agent("cats", z.object({
        joke: z.string(),
    }));
    if (!agentInstance) {
        console.error("Failed to create agent instance");
        return;
    }
    const result = await agentInstance.generate({prompt: [
        {
            role: "user",
            content: "Generate a joke about cats.",
        },
    ]});
    if (!result) {
        console.error("Failed to generate joke");
        return;
    }
    console.log(result.text);
}

main();
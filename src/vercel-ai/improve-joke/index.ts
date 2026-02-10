import { agent } from "../../agent";
import { z } from "zod";

async function main() {
    const topic = "dogs";
    const instructions = `You are a helpful assistant that generates jokes about ${topic}.`;
    const agentInstance = await agent(instructions, z.object({
        joke: z.string().optional(),
        improvedJoke: z.string().optional(),
        polishedJoke: z.string().optional(),
    }));
    if (!agentInstance) {
        console.error("Failed to create agent instance");
        return;
    }

    const joke = await agentInstance.generate({prompt: [
        {
            role: "user",
            content: `Write a short joke about ${topic}.`,
        },
    ]});
    if (!joke) {
        console.error("Failed to generate joke");
        return;
    }

    console.log("Joke Text:", joke.text);
    console.log("Joke Content:", joke.content);

    const jokeOutput = joke.output as { joke: string };

    console.log("Joke Output:", JSON.stringify(jokeOutput, null, 2));

    const improvedJoke = await agentInstance.generate({prompt: [
        {
            role: "user",
            content: `Make this joke funnier by adding wordplay: ${jokeOutput.joke}`,
        },
    ]});
    if (!improvedJoke) {
        console.error("Failed to improve joke");
        return;
    }
    console.log("Improved Joke Text:", improvedJoke.text);

    const improvedJokeOutput = improvedJoke.output as { improvedJoke: string };

    console.log("Improved Joke Output:", JSON.stringify(improvedJokeOutput, null, 2));

    const polishJoke = await agentInstance.generate({prompt: [
        {
            role: "user",
            content: `Add a surprising twist to this joke: ${improvedJokeOutput.improvedJoke}`,
        },
    ]});

    if (!polishJoke) {
        console.error("Failed to polish joke");
        return;
    }

    console.log("Polished Joke Text:", polishJoke.text);

    const polishJokeOutput = polishJoke.output as { polishedJoke: string };

    console.log("Polished Joke Output:", JSON.stringify(polishJokeOutput, null, 2));
}

main();
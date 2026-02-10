import { agent } from "../agent";
import { z } from "zod";

async function main() {
  const topic = "dogs";
  const instructions = `You are a helpful assistant that generates jokes about ${topic}.`;
  const agentInstance = await agent(instructions);
  if (!agentInstance) {
    console.error("Failed to create agent instance");
    return;
  }

  const joke = await agentInstance.generate<{ joke: string }>(
    [
      {
        role: "user",
        content: `Write a short joke about ${topic}.`,
      },
    ],
    {
      structuredOutput: {
        schema: z.object({
          joke: z.string(),
        }),
      },
    },
  );

  if (!joke) {
    console.error("Failed to generate joke");
    return;
  }

  console.log("Joke Text:", joke.text);
  console.log("Joke Output:", joke.object);
  // console.log("Joke Content:", joke.content);

  // const jokeOutput = joke.output as { joke: string };

  // console.log("Joke Output:", JSON.stringify(jokeOutput, null, 2));

  const improvedJoke = await agentInstance.generate<{ improvedJoke: string }>(
    [
      {
        role: "user",
        content: `Make this joke funnier by adding wordplay: ${joke.text}`,
      },
    ],
    {
      structuredOutput: {
        schema: z.object({
          improvedJoke: z.string(),
        }),
      },
    },
  );
  if (!improvedJoke) {
    console.error("Failed to improve joke");
    return;
  }
  console.log("Improved Joke Text:", improvedJoke.text);
  console.log("Improved Joke Output:", improvedJoke.object);

  // const improvedJokeOutput = improvedJoke.output as { improvedJoke: string };

  // console.log("Improved Joke Output:", JSON.stringify(improvedJokeOutput, null, 2));

  const polishJoke = await agentInstance.generate<{ polishedJoke: string }>(
    [
      {
        role: "user",
        content: `Add a surprising twist to this joke: ${improvedJoke.text}`,
      },
    ],
    {
      structuredOutput: {
        schema: z.object({
          polishedJoke: z.string(),
        }),
      },
    },
  );

  if (!polishJoke) {
    console.error("Failed to polish joke");
    return;
  }

  console.log("Polished Joke Text:", polishJoke.text);
  console.log("Polished Joke Output:", polishJoke.object);
  // const polishJokeOutput = polishJoke.output as { polishedJoke: string };

  // console.log("Polished Joke Output:", JSON.stringify(polishJokeOutput, null, 2));
}

main();

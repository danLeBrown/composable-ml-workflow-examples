import { createStep, createWorkflow } from "@mastra/core/workflows";
import { agent } from "../agent";
import { z } from "zod";
import { Mastra } from "@mastra/core";

async function main() {
  const writeJoke = createStep({
    id: "writeJoke",
    inputSchema: z.object({ topic: z.string() }),
    outputSchema: z.object({ joke: z.string() }),
    execute: async ({ inputData, mastra }) => {
      const { topic } = inputData;
      const agent = mastra.getAgent("testAgent");
      const response = await agent.generate(`Write a joke about ${topic}.`, {
        structuredOutput: {
          schema: z.object({
            joke: z.string(),
          }),
        },
      });

      return response.object;
    },
  });

  const writePoem = createStep({
    id: "writePoem",
    inputSchema: z.object({ topic: z.string() }),
    outputSchema: z.object({ poem: z.string() }),
    execute: async ({ inputData, mastra }) => {
      const { topic } = inputData;
      const agent = mastra.getAgent("testAgent");
      const response = await agent.generate(`Write a poem about ${topic}.`, {
        structuredOutput: {
          schema: z.object({
            poem: z.string(),
          }),
        },
      });

      return response.object;
    },
  });

  const writeStory = createStep({
    id: "writeStory",
    inputSchema: z.object({ topic: z.string() }),
    outputSchema: z.object({ story: z.string() }),
    execute: async ({ inputData, mastra }) => {
      const { topic } = inputData;
      const agent = mastra.getAgent("testAgent");
      const response = await agent.generate(`Write a story about ${topic}.`, {
        structuredOutput: {
          schema: z.object({
            story: z.string(),
          }),
        },
      });

      return response.object;
    },
  });

  const testWorkflow = createWorkflow({
    id: "workflow",
    inputSchema: z.object({ topic: z.string() }),
    outputSchema: z.object({
      joke: z.string(),
      poem: z.string(),
      story: z.string(),
    }),
  })
    .parallel([writeJoke, writePoem, writeStory])
    .commit();

  //   console.log(testWorkflow.state);

  const mastra = new Mastra({
    workflows: { testWorkflow },
    agents: {
      testAgent: await agent("You are a helpful assistant that can write jokes, poems, and stories."),
    },
  });

  const getTestWorkflow =  mastra.getWorkflow("testWorkflow");
  if (!getTestWorkflow) {
    console.error("Failed to get test workflow");
    return;
  }

  const run = await testWorkflow.createRun();

  const result = await run.start({ inputData: { topic: "cats" }, });
  console.log(result);
}

main();

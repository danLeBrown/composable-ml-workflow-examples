# Tool calling and structured output

## Short answers

1. **If I use `src/agent.ts` (ToolLoopAgent) with structured output, does tool calling still work?**  
   **No, not in a guaranteed way.** The agent has both `output: Output.object(schema)` and `tools`. The model can satisfy the schema by generating JSON directly and never calling tools. So you get a result, but you do **not** get guaranteed tool use. For workflows that must hit tools (DB, APIs, etc.), the agent as currently written is not sufficient.

2. **Why did we add `stopWhen`?**  
   **Not to force tool use.** `stopWhen: stepCountIs(5)` only limits how many steps the tool loop can take (so it doesn’t run forever). What **forces** tool use is `toolChoice: 'required'`. So:
   - **`toolChoice: 'required'`** → model must call at least one tool.
   - **`stopWhen`** → when to stop the multi-step loop (e.g. after 5 steps).

## The constraint

The official AI SDK does **not** support using `toolChoice: 'required'` and structured output (`output: Output.object(...)`) in the **same** call. So in one shot you either:

- force tool use and get no schema on the final answer, or  
- get structured output but the model may skip tools.

ai-sdk-ollama has an option `enhancedOptions.enableToolsWithStructuredOutput` that uses a two-phase approach, but it only triggers when the deprecated `experimental_output` key is present. With AI SDK v6’s `output` option, that path does **not** run, so you can’t rely on it for “required tools + structured output” in one call.

## Composable pattern: tools first, then structured output

For a workflow system where you need **both**:

- guaranteed tool calling (DB, etc.), and  
- a structured schema for the final answer,

use **two phases**:

1. **Phase 1:** `generateText` with `tools`, `toolChoice: 'required'`, and **no** `output`.  
   → Model must call tools; you get `result.steps`, `result.toolCalls`, `result.toolResults`.

2. **Phase 2:** Either  
   - **A)** Another `generateText` with `output: Output.object(schema)` and the tool results (and maybe original prompt) in the prompt/messages, so the model fills the schema from context, or  
   - **B)** Build the structured result in code from `result.toolResults` (e.g. your DB tool already returns typed data; you don’t need the LLM to shape it).

Option B is usually better when your tools already return the shape you need; option A is useful when the final answer is a mix of tool outputs and model reasoning.

The helper **`src/workflow/generateWithRequiredToolsAndOutput.ts`** implements the two-phase pattern (Phase 1 + Phase 2A): it runs once with `toolChoice: 'required'` and no output, then once with `output: Output.object(schema)` and the tool results in the prompt. You get back `output`, `steps`, `toolCalls`, and `toolResults`, so you can depend on both tool calling and structured output in a composable way.

---

## Mastra: structured output + tool calling

**Mastra** uses the same underlying AI SDK (and can use the same providers, e.g. Ollama). So the same limitation can apply: if you pass both **structured output** and **tools** in one call, the model may satisfy the schema without calling tools.

- **Mastra recommendation for tool calling:** use `Agent.generate(messages, { toolChoice: 'required', maxSteps, onStepFinish })`. You get `FullOutput` with `steps`, `reasoningText`, `toolCalls`, `toolResults`, and `text`. See **`src/mastra-ai/tool-calling/index.ts`** (refactored to use the Mastra Agent and log steps/reasoning).
- **Testing Mastra with structured output + tools:** run **`pnpm run cli mastra-ai tool-calling-structured-output-test`**. That script calls `agent.generate()` with both `structuredOutput: { schema }` and `toolChoice: 'required'`. If you see no tool calls, Mastra has the same “model skips to schema” behavior; if you see tool calls, Mastra (or the provider) may be handling it differently (e.g. two-phase internally or different tool-choice handling).
- **Two-phase in Vercel:** **`src/vercel-ai/two-phase-option/index.ts`** uses `generateWithRequiredToolsAndOutput()` so tools are forced first, then structured output is filled from tool results.

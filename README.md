# demo-vercel-ai

A small demo project for trying out the **Vercel AI SDK** and **Mastra AI SDK** with [Ollama](https://ollama.com) (e.g. `llama3.2`). It focuses on tool calling, structured output, and a composable CLI so you can run scripts by project and name without repeating yourself.

## Prerequisites

- **Node.js** (v18+)
- **pnpm** (`npm install -g pnpm`)
- **Ollama** with a model (e.g. `ollama pull llama3.2`)

## Setup

```bash
pnpm install
```

## Running scripts

Scripts are grouped by SDK: **vercel-ai** and **mastra-ai**. Each script lives under `src/<project>/<script-name>/index.ts`.

### Option 1: Unified CLI (recommended)

```bash
pnpm run cli <project-name> <script-name>
```

**Examples:**

```bash
# Vercel AI SDK
pnpm run cli vercel-ai generate-joke
pnpm run cli vercel-ai improve-joke
pnpm run cli vercel-ai tool-calling
pnpm run cli vercel-ai two-phase-option

# Mastra AI SDK
pnpm run cli mastra-ai improve-joke
pnpm run cli mastra-ai tool-calling
pnpm run cli mastra-ai tool-calling-structured-output-test
pnpm run cli mastra-ai workflow
```

### Option 2: Direct npm scripts (for a few wired scripts)

```bash
pnpm run generate-joke   # vercel-ai
pnpm run improve-joke   # vercel-ai
```

## Project structure

```
src/
├── cli.ts                 # Unified CLI: pnpm run cli <project> <script>
├── tools.ts               # Shared tools (multiply, divide, add, subtract)
├── vercel-ai/
│   ├── agent.ts           # ToolLoopAgent (Vercel AI SDK)
│   ├── generate-joke/
│   ├── improve-joke/
│   ├── tool-calling/      # generateText + toolChoice: 'required', no schema
│   ├── two-phase-option/ # Tools first, then structured output (two-phase)
│   └── workflow/
│       └── generateWithRequiredToolsAndOutput.ts  # Two-phase helper
└── mastra-ai/
    ├── agent.ts           # Mastra Agent
    ├── improve-joke/
    ├── tool-calling/      # Agent.generate + toolChoice, steps/reasoning
    ├── tool-calling-structured-output-test/  # structuredOutput + toolChoice test
    └── workflow/
```

## Tool calling vs structured output

A single LLM call cannot reliably do **both** “must call tools” and “return a structured schema” in the official AI SDK: the model can satisfy the schema by generating JSON and never calling tools.

- **Force tool use:** use `toolChoice: 'required'` and **no** structured output in that call.
- **Structured output after tools:** use a **two-phase** pattern:
  1. Run with `toolChoice: 'required'` and tools; collect tool results.
  2. Either run a second call with `output: Output.object(schema)` and tool results in the prompt, or build the structured result in code from `toolResults`.

**In this repo:**

- **Vercel:** `src/vercel-ai/tool-calling/` forces tool use (no schema). `src/vercel-ai/two-phase-option/` and `src/vercel-ai/workflow/generateWithRequiredToolsAndOutput.ts` implement the two-phase pattern.
- **Mastra:** `src/mastra-ai/tool-calling/` uses Mastra’s `Agent.generate` with `toolChoice: 'required'` and logs steps/reasoning. `src/mastra-ai/tool-calling-structured-output-test/` shows that Mastra has the same limitation when both `structuredOutput` and `toolChoice: 'required'` are used in one call.

For a longer explanation, patterns, and Mastra notes, see **[docs/TOOL_CALLING_AND_STRUCTURED_OUTPUT.md](docs/TOOL_CALLING_AND_STRUCTURED_OUTPUT.md)**.

## Tech stack

- **Vercel AI SDK** (`ai`, `ai-sdk-ollama`) – agents, tool loops, structured output
- **Mastra** (`@mastra/core`) – agents, workflows, memory
- **Ollama** – local LLM (e.g. `llama3.2`)
- **Zod** – schemas
- **tsx** – run TypeScript scripts

## License

ISC · danLeBrown

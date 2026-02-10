import { tool } from "ai";
import { z } from "zod";

// tool({
//     description: 'Execute Python code',
//     inputSchema: z.object({
//       code: z.string(),
//     }),
//     execute: async ({ code }) => {
//       // Execute code and return result
//       return { output: 'Code executed successfully' };
//     },
//   }),
function multiply() {
    return tool({
        description: "Multiply two numbers and return the result",
        inputSchema: z.object({
            a: z.coerce.number(),
            b: z.coerce.number(),
        }),
        execute: async ({ a, b }) => {
            return { output: a * b };
        },
        strict: true, // Enable strict validation for this tool
    });
}

function divide() {
    return tool({
        description: "Divide two numbers and return the result",
        inputSchema: z.object({
            a: z.coerce.number(),
            b: z.coerce.number(),
        }),
        execute: async ({ a, b }) => {
            return { output: a / b };
        },
        strict: true, // Enable strict validation for this tool
    });
}

function add() {
    return tool({
        description: "Add two numbers and return the result",
        inputSchema: z.object({
            a: z.coerce.number(),
            b: z.coerce.number(),
        }),
        execute: async ({ a, b }) => {
            return { output: a + b };
        },
        strict: true, // Enable strict validation for this tool
    });
}

function subtract() {
    return tool({
        description: "Subtract two numbers and return the result",
        inputSchema: z.object({
            a: z.coerce.number(),
            b: z.coerce.number(),
        }),
        execute: async ({ a, b }) => {
            return { output: a - b };
        },
        strict: true, // Enable strict validation for this tool
    });
}

export const tools = {
    multiply: multiply(),
    divide: divide(),
    add: add(),
    subtract: subtract(),
};
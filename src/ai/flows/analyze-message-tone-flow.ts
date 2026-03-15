'use server';
/**
 * @fileOverview An AI agent for analyzing the tone of a message.
 *
 * - analyzeMessageTone - A function that handles the message tone analysis process.
 * - AnalyzeMessageToneInput - The input type for the analyzeMessageTone function.
 * - AnalyzeMessageToneOutput - The return type for the analyzeMessageTone function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AnalyzeMessageToneInputSchema = z.object({
  message: z.string().describe('The drafted message text to analyze.'),
});
export type AnalyzeMessageToneInput = z.infer<typeof AnalyzeMessageToneInputSchema>;

const AnalyzeMessageToneOutputSchema = z.object({
  tone: z.enum(['positive', 'neutral', 'negative']).describe('The overall tone of the message.').nullable(),
  sentiment: z.string().describe('A detailed description of the message\'s sentiment and nuances.').nullable(),
  suggestions: z.array(z.string()).describe('Suggestions to improve the message\'s tone or clarity if needed.').nullable(),
});
export type AnalyzeMessageToneOutput = z.infer<typeof AnalyzeMessageToneOutputSchema>;

export async function analyzeMessageTone(input: AnalyzeMessageToneInput): Promise<AnalyzeMessageToneOutput> {
  return analyzeMessageToneFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeMessageTonePrompt',
  input: { schema: AnalyzeMessageToneInputSchema },
  output: { schema: AnalyzeMessageToneOutputSchema },
  prompt: `You are an AI assistant specialized in analyzing the tone and sentiment of written messages. Your goal is to help users ensure their messages convey the intended sentiment and avoid misunderstandings.

Analyze the following message and provide an assessment of its overall tone, a detailed description of its sentiment, and any suggestions for improvement to achieve a clearer or more appropriate tone.

Message: {{{message}}}`,
});

const analyzeMessageToneFlow = ai.defineFlow(
  {
    name: 'analyzeMessageToneFlow',
    inputSchema: AnalyzeMessageToneInputSchema,
    outputSchema: AnalyzeMessageToneOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  },
);

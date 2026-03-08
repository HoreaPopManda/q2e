'use server';
/**
 * @fileOverview This file implements a Genkit flow for mapping user-inputted medical conditions to relevant medical specialties using AI.
 *
 * - aiConditionToSpecialtyMapping - A function that maps a medical condition to relevant specialties.
 * - ConditionInput - The input type for the aiConditionToSpecialtyMapping function.
 * - SpecialtyOutput - The return type for the aiConditionToSpecialtyMapping function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Input Schema
const ConditionInputSchema = z.object({
  condition: z.string().describe('The medical condition described in natural language.'),
});
export type ConditionInput = z.infer<typeof ConditionInputSchema>;

// Output Schema
const SpecialtyOutputSchema = z.object({
  specialties: z.array(z.string()).describe('An array of suggested medical specialties relevant to the condition.'),
});
export type SpecialtyOutput = z.infer<typeof SpecialtyOutputSchema>;

// Define the prompt
const conditionToSpecialtyPrompt = ai.definePrompt({
  name: 'conditionToSpecialtyPrompt',
  input: {schema: ConditionInputSchema},
  output: {schema: SpecialtyOutputSchema},
  prompt: `You are an AI assistant specializing in medical triage. Your task is to analyze a user-described medical condition and identify the most relevant medical specialties that would typically treat such a condition. Even with imperfect spelling or phrasing, use your medical knowledge to understand the user's intent.

Given the following medical condition, provide a list of highly relevant medical specialties.

Medical Condition: "{{{condition}}}"

Output ONLY a JSON array of strings, where each string is a medical specialty. Do not include any other text or formatting. Example: ["Cardiology", "Emergency Medicine"]`
});

// Define the flow
const aiConditionToSpecialtyMappingFlow = ai.defineFlow(
  {
    name: 'aiConditionToSpecialtyMappingFlow',
    inputSchema: ConditionInputSchema,
    outputSchema: SpecialtyOutputSchema,
  },
  async (input) => {
    const {output} = await conditionToSpecialtyPrompt(input);
    if (!output) {
      throw new Error('Failed to get specialty mapping from AI.');
    }
    return output;
  }
);

// Wrapper function for the flow
export async function aiConditionToSpecialtyMapping(input: ConditionInput): Promise<SpecialtyOutput> {
  return aiConditionToSpecialtyMappingFlow(input);
}

'use server';

/**
 * @fileOverview A flow that transcribes voice input and processes the request.
 *
 * - transcribeVoiceInputAndProcessRequest - A function that transcribes voice input and processes the request.
 * - TranscribeVoiceInputAndProcessRequestInput - The input type for the transcribeVoiceInputAndProcessRequest function.
 * - TranscribeVoiceInputAndProcessRequestOutput - The return type for the transcribeVoiceInputAndProcessRequest function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TranscribeVoiceInputAndProcessRequestInputSchema = z.object({
  voiceDataUri: z
    .string()
    .describe(
      'The voice input as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' // Corrected typo here
    ),
  currentScreenDataUri: z
    .string()
    .describe(
      'A screenshot of the current screen, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' // Corrected typo here
    ),
  nativeLanguage: z.string().describe('The native language of the user.'),
});

export type TranscribeVoiceInputAndProcessRequestInput = z.infer<
  typeof TranscribeVoiceInputAndProcessRequestInputSchema
>;

const TranscribeVoiceInputAndProcessRequestOutputSchema = z.object({
  guidanceText: z
    .string()
    .describe('The voice-based guidance to the user in their native language.'),
});

export type TranscribeVoiceInputAndProcessRequestOutput = z.infer<
  typeof TranscribeVoiceInputAndProcessRequestOutputSchema
>;

export async function transcribeVoiceInputAndProcessRequest(
  input: TranscribeVoiceInputAndProcessRequestInput
): Promise<TranscribeVoiceInputAndProcessRequestOutput> {
  return transcribeVoiceInputAndProcessRequestFlow(input);
}

const transcribeVoiceInputAndProcessRequestPrompt = ai.definePrompt({
  name: 'transcribeVoiceInputAndProcessRequestPrompt',
  input: {schema: TranscribeVoiceInputAndProcessRequestInputSchema},
  output: {schema: TranscribeVoiceInputAndProcessRequestOutputSchema},
  prompt: `You are an AI assistant helping a user navigate a government website.

  The user has provided voice input in their native language: {{{nativeLanguage}}}.
  Here is the voice input (transcribed):
  {{transcribeAudio url=voiceDataUri}}

  Here is a screenshot of the current screen:
  {{media url=currentScreenDataUri}}

  Based on the user's voice input and the current screen, provide clear, concise, and actionable guidance to the user in their native language.
  The guidance should be specific to the task the user is trying to accomplish and should take into account the current state of the screen.
  The guidance should be spoken using text-to-speech so keep the sentences short.

  Output guidance in the user's native language: {{{nativeLanguage}}}.`, // Added language output instruction
});

const transcribeVoiceInputAndProcessRequestFlow = ai.defineFlow(
  {
    name: 'transcribeVoiceInputAndProcessRequestFlow',
    inputSchema: TranscribeVoiceInputAndProcessRequestInputSchema,
    outputSchema: TranscribeVoiceInputAndProcessRequestOutputSchema,
  },
  async input => {
    const {output} = await transcribeVoiceInputAndProcessRequestPrompt(input);
    return output!;
  }
);

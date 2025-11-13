'use server';

/**
 * @fileOverview Analyzes the user's screen and provides voice-based guidance in their native language.
 *
 * - analyzeScreenAndProvideGuidance - A function that handles the screen analysis and guidance process.
 * - AnalyzeScreenAndProvideGuidanceInput - The input type for the analyzeScreenAndProvideGuidance function.
 * - AnalyzeScreenAndProvideGuidanceOutput - The return type for the analyzeScreenAndProvideGuidance function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import wav from 'wav';

const AnalyzeScreenAndProvideGuidanceInputSchema = z.object({
  screenDataUri: z
    .string()
    .describe(
      "A screenshot of the user's screen, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  userRequest: z.string().describe('The user request in their native language.'),
  nativeLanguage: z.string().describe('The native language of the user.'),
});
export type AnalyzeScreenAndProvideGuidanceInput = z.infer<typeof AnalyzeScreenAndProvideGuidanceInputSchema>;

const AnalyzeScreenAndProvideGuidanceOutputSchema = z.object({
  guidanceAudioUri: z
    .string()
    .describe(
      'An audio data URI containing voice-based guidance in the user’s native language in WAV format.'
    ),
});
export type AnalyzeScreenAndProvideGuidanceOutput = z.infer<typeof AnalyzeScreenAndProvideGuidanceOutputSchema>;

export async function analyzeScreenAndProvideGuidance(
  input: AnalyzeScreenAndProvideGuidanceInput
): Promise<AnalyzeScreenAndProvideGuidanceOutput> {
  return analyzeScreenAndProvideGuidanceFlow(input);
}

const analyzeScreenAndProvideGuidancePrompt = ai.definePrompt({
  name: 'analyzeScreenAndProvideGuidancePrompt',
  input: {
    schema: AnalyzeScreenAndProvideGuidanceInputSchema,
  },
  prompt: `You are an AI assistant helping users navigate government websites. The user has shared their screen with you and has requested help with the following task in their native language: {{{userRequest}}}.

  Analyze the current screen content provided below:

  {{media url=screenDataUri}}

  Provide clear, concise, step-by-step instructions in the user's native language, {{{nativeLanguage}}}, to guide them towards completing their task. Focus on elements visible on the screen and provide specific actions the user should take. Be as short as possible, but don't skip required steps.
  Respond in a way that can directly be converted to audio using a text-to-speech model.
  Speak to the user directly. For example, say "Click the button in the top right that says..."
  `,
});

const analyzeScreenAndProvideGuidanceFlow = ai.defineFlow(
  {
    name: 'analyzeScreenAndProvideGuidanceFlow',
    inputSchema: AnalyzeScreenAndProvideGuidanceInputSchema,
    outputSchema: AnalyzeScreenAndProvideGuidanceOutputSchema,
  },
  async input => {
    const {nativeLanguage} = input;

    const promptResponse = await analyzeScreenAndProvideGuidancePrompt(input);
    const ttsResponse = await ai.generate({
      model: 'googleai/gemini-2.5-flash-preview-tts',
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {
              voiceName: nativeLanguage === 'tamil' ? 'Algenib' : 'Algenib',
            },
          },
        },
      },
      prompt: promptResponse.text,
    });

    if (!ttsResponse.media) {
      throw new Error('No media returned from TTS model.');
    }

    const audioBuffer = Buffer.from(
      ttsResponse.media.url.substring(ttsResponse.media.url.indexOf(',') + 1),
      'base64'
    );

    const guidanceAudioUri = 'data:audio/wav;base64,' + (await toWav(audioBuffer));

    return {
      guidanceAudioUri: guidanceAudioUri,
    };
  }
);

async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    let bufs = [] as any[];
    writer.on('error', reject);
    writer.on('data', function (d) {
      bufs.push(d);
    });
    writer.on('end', function () {
      resolve(Buffer.concat(bufs).toString('base64'));
    });

    writer.write(pcmData);
    writer.end();
  });
}
































































































































































































































































































































































































































































































































































































































































































































































































































































































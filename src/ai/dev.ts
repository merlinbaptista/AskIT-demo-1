import { config } from 'dotenv';
config();

import '@/ai/flows/analyze-screen-and-provide-guidance.ts';
import '@/ai/flows/transcribe-voice-input-and-process-request.ts';
// @/app/actions.ts
'use server';

import { generateVideo } from '@/ai/flows/generate-video';
import { refineVideo } from '@/ai/flows/refine-video';

interface ActionResult {
  message: string;
  videoUri?: string;
  error?: string;
}

export async function submitPrompt(
  currentVideoUri: string | null,
  prompt: string,
): Promise<ActionResult> {
  if (!prompt) {
    return { message: '', error: 'Prompt cannot be empty.' };
  }

  try {
    if (!currentVideoUri) {
      const result = await generateVideo({ prompt });
      return {
        message: `I've created a video for you based on your prompt: "${prompt}"`,
        videoUri: result.videoDataUri,
      };
    } else {
      const result = await refineVideo({
        userInput: prompt,
        videoDataUri: currentVideoUri,
      });
      return {
        message: `I've refined the video based on your request: "${prompt}"`,
        videoUri: result.refinedVideoDataUri,
      };
    }
  } catch (e) {
    console.error(e);
    const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
    return {
      message: `Sorry, I encountered an error while processing your request. Please try again. \n\n${errorMessage}`,
      error: errorMessage,
    };
  }
}

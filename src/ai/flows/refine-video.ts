'use server';

/**
 * @fileOverview Flow for refining a generated video based on user input.
 *
 * - refineVideo - A function that refines a video based on user input.
 * - RefineVideoInput - The input type for the refineVideo function.
 * - RefineVideoOutput - The return type for the refineVideo function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RefineVideoInputSchema = z.object({
  videoDataUri: z
    .string()
    .describe(
      'The video to be refined, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' /* example: data:video/mp4;base64,TKTKTKTK */
    ),
  userInput: z.string().describe('The user input describing the desired refinements.'),
});
export type RefineVideoInput = z.infer<typeof RefineVideoInputSchema>;

const RefineVideoOutputSchema = z.object({
  refinedVideoDataUri: z
    .string()
    .describe(
      'The refined video, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.'
    ),
});
export type RefineVideoOutput = z.infer<typeof RefineVideoOutputSchema>;

export async function refineVideo(input: RefineVideoInput): Promise<RefineVideoOutput> {
  return refineVideoFlow(input);
}

const refineVideoPrompt = ai.definePrompt({
  name: 'refineVideoPrompt',
  input: {schema: RefineVideoInputSchema},
  output: {schema: RefineVideoOutputSchema},
  prompt: `You are an AI video refinement expert. A user has provided a video and instructions on how to refine it. Refine the video based on the user's input. Do not create a new video, make modifications and improvements to the existing one.

Original Video: {{media url=videoDataUri}}
Refinement Instructions: {{{userInput}}}`,
});

const refineVideoFlow = ai.defineFlow(
  {
    name: 'refineVideoFlow',
    inputSchema: RefineVideoInputSchema,
    outputSchema: RefineVideoOutputSchema,
  },
  async input => {
    let {operation} = await ai.generate({
      model: 'googleai/veo-3.0-generate-preview',
      prompt: [
        {text: input.userInput},
        {media: {url: input.videoDataUri}},
      ],
    });

    if (!operation) {
      throw new Error('Expected the model to return an operation');
    }

    // Wait until the operation completes. Note that this may take some time, maybe even up to a minute. Design the UI accordingly.
    while (!operation.done) {
      operation = await ai.checkOperation(operation);
      // Sleep for 5 seconds before checking again.
      await new Promise(resolve => setTimeout(resolve, 5000));
    }

    if (operation.error) {
      throw new Error('failed to generate video: ' + operation.error.message);
    }

    const video = operation.output?.message?.content.find(p => !!p.media);
    if (!video) {
      throw new Error('Failed to find the generated video');
    }

    const fetch = (await import('node-fetch')).default;
    // Add API key before fetching the video.
    const videoDownloadResponse = await fetch(
      `${video.media!.url}&key=${process.env.GEMINI_API_KEY}`
    );
    if (
      !videoDownloadResponse ||
      videoDownloadResponse.status !== 200 ||
      !videoDownloadResponse.body
    ) {
      throw new Error('Failed to fetch video');
    }

    const buffer = await videoDownloadResponse.arrayBuffer();
    const base64 = Buffer.from(buffer).toString('base64');
    const refinedVideoDataUri = `data:video/mp4;base64,${base64}`;

    return {refinedVideoDataUri};
  }
);
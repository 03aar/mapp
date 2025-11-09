import type { NextApiRequest, NextApiResponse } from 'next';
import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';
import path from 'path';
import fs from 'fs';
import { Scene } from '@/lib/types';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { scene } = req.body as { scene: Scene };

  if (!scene) {
    return res.status(400).json({ error: 'Scene data is required' });
  }

  try {
    // Create output directory if it doesn't exist
    const outputDir = path.join(process.cwd(), 'public', 'videos');
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    // Generate unique filename
    const timestamp = Date.now();
    const outputPath = path.join(outputDir, `scene-${timestamp}.mp4`);

    // Bundle the Remotion project
    const bundleLocation = await bundle({
      entryPoint: path.resolve('./remotion/Root.tsx'),
      webpackOverride: (config) => config,
    });

    // Get composition
    const composition = await selectComposition({
      serveUrl: bundleLocation,
      id: 'Scene',
      inputProps: { scene },
    });

    // Calculate duration based on beats
    const totalDuration = scene.beats.reduce((sum, beat) => sum + beat.duration, 0);
    const durationInFrames = totalDuration * 30; // 30 fps

    // Render video
    await renderMedia({
      composition: {
        ...composition,
        durationInFrames,
        props: { scene },
      },
      serveUrl: bundleLocation,
      codec: 'h264',
      outputLocation: outputPath,
      inputProps: { scene },
    });

    // Return the public URL
    const publicUrl = `/videos/scene-${timestamp}.mp4`;

    return res.status(200).json({
      success: true,
      videoUrl: publicUrl,
      message: 'Video exported successfully'
    });
  } catch (error: any) {
    console.error('Error exporting video:', error);
    return res.status(500).json({
      error: error.message || 'Failed to export video. Please try again.'
    });
  }
}

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '10mb',
    },
    responseLimit: false,
  },
  maxDuration: 300, // 5 minutes
};

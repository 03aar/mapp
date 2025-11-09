import type { NextApiRequest, NextApiResponse } from 'next';
import Anthropic from '@anthropic-ai/sdk';
import { Scene } from '@/lib/types';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || '',
});

const SYSTEM_PROMPT = `You are an AI that converts natural language descriptions into structured scene definitions for animated explainer videos.

Given a user's description, analyze it and return a JSON object with this exact structure:
{
  "title": "Scene Title",
  "entities": [
    {
      "id": "unique_id",
      "label": "Display Name",
      "emoji": "📱",
      "x": 100,
      "y": 200
    }
  ],
  "arrows": [
    {
      "from": "source_entity_id",
      "to": "target_entity_id",
      "label": "Arrow Label"
    }
  ],
  "beats": [
    {
      "duration": 2,
      "show": ["entity_id1", "entity_id2"],
      "animate": "entity_id1->entity_id2",
      "narration": "What happens in this beat"
    }
  ]
}

Guidelines:
- Use 3-5 entities for clarity
- Position entities horizontally (x: 100-900, y: around 200)
- Space entities 200-300px apart
- Use relevant emojis
- Create 3-5 beats for the animation
- Each beat should reveal entities progressively
- Narration should explain what's happening
- Use simple, clear language
- Arrows show data/process flow

Return ONLY the JSON object, no additional text.`;

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { prompt } = req.body;

  if (!prompt || typeof prompt !== 'string') {
    return res.status(400).json({ error: 'Prompt is required' });
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return res.status(500).json({
      error: 'ANTHROPIC_API_KEY not configured. Please add it to your .env file.'
    });
  }

  try {
    const message = await anthropic.messages.create({
      model: process.env.CLAUDE_MODEL || 'claude-3-sonnet-20240229',
      max_tokens: 2048,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: `Create an explainer video scene for: ${prompt}`
        }
      ]
    });

    const content = message.content[0];
    if (content.type !== 'text') {
      throw new Error('Unexpected response type from Claude');
    }

    // Extract JSON from response (handle potential markdown code blocks)
    let jsonText = content.text.trim();
    if (jsonText.startsWith('```json')) {
      jsonText = jsonText.slice(7);
    } else if (jsonText.startsWith('```')) {
      jsonText = jsonText.slice(3);
    }
    if (jsonText.endsWith('```')) {
      jsonText = jsonText.slice(0, -3);
    }
    jsonText = jsonText.trim();

    const scene: Scene = JSON.parse(jsonText);

    // Validate the scene structure
    if (!scene.title || !Array.isArray(scene.entities) ||
        !Array.isArray(scene.arrows) || !Array.isArray(scene.beats)) {
      throw new Error('Invalid scene structure returned from Claude');
    }

    return res.status(200).json({ scene });
  } catch (error: any) {
    console.error('Error generating scene:', error);
    return res.status(500).json({
      error: error.message || 'Failed to generate scene. Please try again.'
    });
  }
}

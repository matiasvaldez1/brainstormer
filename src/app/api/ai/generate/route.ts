import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic();

export async function POST(request: NextRequest) {
  try {
    const { topic } = await request.json();

    if (!topic || typeof topic !== 'string') {
      return NextResponse.json(
        { error: 'Topic is required' },
        { status: 400 }
      );
    }

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: `Generate 6 creative brainstorming ideas about the following topic: "${topic}"

Return your response as a JSON array with objects containing "title" (short, catchy title, max 5 words) and "description" (1-2 sentences explaining the idea).

Example format:
[
  {"title": "Solar-Powered Delivery Drones", "description": "Autonomous drones that use solar panels to extend flight range for eco-friendly package delivery."},
  {"title": "AI Recipe Generator", "description": "An app that creates unique recipes based on ingredients you have at home."}
]

Return ONLY the JSON array, no other text.`,
        },
      ],
    });

    // Extract the text content
    const textContent = message.content.find((block) => block.type === 'text');
    if (!textContent || textContent.type !== 'text') {
      throw new Error('No text response from AI');
    }

    // Parse the JSON response
    const ideas = JSON.parse(textContent.text);

    return NextResponse.json({ ideas });
  } catch (error) {
    console.error('AI generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate ideas' },
      { status: 500 }
    );
  }
}

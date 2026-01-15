import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic();

export async function POST(request: NextRequest) {
  try {
    const { title, description } = await request.json();

    if (!title) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    }

    const prompt = `You are a brainstorming assistant. Given this idea, generate 4 sub-ideas or related concepts that expand on it.

Main Idea: "${title}"
${description ? `Description: "${description}"` : ''}

Generate exactly 4 sub-ideas that:
1. Break down the main idea into components
2. Explore different aspects or angles
3. Suggest related concepts or next steps
4. Are specific and actionable

Return your response as a JSON array of objects with "title" and "description" fields.
Example format:
[
  {"title": "Sub-idea 1", "description": "Brief description of this sub-idea"},
  {"title": "Sub-idea 2", "description": "Brief description of this sub-idea"},
  {"title": "Sub-idea 3", "description": "Brief description of this sub-idea"},
  {"title": "Sub-idea 4", "description": "Brief description of this sub-idea"}
]

Only return the JSON array, no other text.`;

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      messages: [{ role: 'user', content: prompt }],
    });

    const content = message.content[0];
    if (content.type !== 'text') {
      throw new Error('Unexpected response type');
    }

    const ideas = JSON.parse(content.text);

    return NextResponse.json({ ideas });
  } catch (error) {
    console.error('AI expand error:', error);
    return NextResponse.json(
      { error: 'Failed to expand idea' },
      { status: 500 }
    );
  }
}

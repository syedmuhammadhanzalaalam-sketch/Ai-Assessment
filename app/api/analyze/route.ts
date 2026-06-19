import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

export const runtime = 'nodejs';
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.NVIDIA_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { success: false, error: 'NVIDIA API key not configured.' },
        { status: 500 }
      );
    }

    const client = new OpenAI({
      baseURL: 'https://integrate.api.nvidia.com/v1',
      apiKey,
    });

    const { assessment, studentAnswers, model } = await req.json();
    const selectedModel = model || 'meta/llama-3.3-70b-instruct';

    const systemPrompt = `You are an expert educational analyst. Evaluate student performance and provide actionable feedback.

CRITICAL: Always respond with valid JSON only. No markdown, no backticks — pure raw JSON.`;

    const userPrompt = `Analyze this student assessment performance and return ONLY valid JSON (no markdown):
{
  "score": 75,
  "percentage": 75,
  "grade": "B",
  "performance": "proficient",
  "totalCorrect": 15,
  "totalQuestions": 20,
  "strengths": ["Strength 1", "Strength 2"],
  "weaknesses": ["Weakness 1", "Weakness 2"],
  "bloomsPerformance": {
    "remember": 90, "understand": 80, "apply": 70,
    "analyze": 60, "evaluate": 50, "create": 40
  },
  "recommendations": [
    { "priority": "high", "area": "Topic", "suggestion": "Actionable suggestion" }
  ],
  "nextSteps": ["Next step 1", "Next step 2"],
  "motivationalMessage": "Encouraging message for student",
  "parentReport": "Summary for parent communication"
}`;

    const completion = await client.chat.completions.create({
      model: selectedModel,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      max_tokens: 2000,
      temperature: 0.4,
    });

    const content = completion.choices[0]?.message?.content || '';
    const cleaned = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No valid JSON in response');

    const analysis = JSON.parse(jsonMatch[0]);
    return NextResponse.json({ success: true, analysis, model: selectedModel });

  } catch (error: any) {
    console.error('Analyze error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

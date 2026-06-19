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

    const { problem, subject, gradeLevel, model } = await req.json();
    const selectedModel = model || 'meta/llama-3.3-70b-instruct';

    const systemPrompt = `You are an expert tutor and problem-solving specialist. Break down problems step-by-step with clear explanations. Help students understand the WHY behind every step.

CRITICAL: Always respond with valid JSON only. No markdown, no backticks — pure raw JSON.`;

    const userPrompt = `Solve this ${subject || 'academic'} problem for a ${gradeLevel || 'student'} and provide a comprehensive solution:

PROBLEM: ${problem}

Return ONLY valid JSON (no markdown, no backticks):
{
  "problem": "${problem.replace(/"/g, "'")}",
  "subject": "${subject || 'General'}",
  "finalAnswer": "The complete final answer",
  "difficulty": "medium",
  "estimatedTime": 5,
  "steps": [
    {
      "stepNumber": 1,
      "title": "Step title",
      "explanation": "What we are doing and why",
      "calculation": "The actual work or calculation",
      "result": "Result of this step",
      "tip": "Helpful tip for this step"
    }
  ],
  "keyConcepts": ["concept1", "concept2"],
  "commonMistakes": ["Mistake to avoid 1", "Mistake to avoid 2"],
  "alternativeApproaches": [
    {
      "name": "Alternative method name",
      "description": "How this approach works",
      "whenToUse": "When this approach is better"
    }
  ],
  "relatedProblems": ["Similar problem 1", "Similar problem 2"],
  "practiceProblems": [
    {
      "problem": "Practice problem text",
      "difficulty": "easy",
      "answer": "Answer",
      "hint": "Hint"
    }
  ],
  "conceptExplanation": "Deep explanation of the underlying concept",
  "realWorldApplication": "How this applies in real life",
  "prerequisiteKnowledge": ["Prerequisite 1", "Prerequisite 2"]
}`;

    const completion = await client.chat.completions.create({
      model: selectedModel,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      max_tokens: 3000,
      temperature: 0.3,
    });

    const content = completion.choices[0]?.message?.content || '';
    const cleaned = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No valid JSON in response');

    const solution = JSON.parse(jsonMatch[0]);
    return NextResponse.json({ success: true, solution, model: selectedModel });

  } catch (error: any) {
    console.error('Solve error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

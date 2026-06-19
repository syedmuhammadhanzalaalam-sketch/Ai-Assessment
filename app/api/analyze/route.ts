import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

const client = new OpenAI({
  baseURL: 'https://integrate.api.nvidia.com/v1',
  apiKey: process.env.NVIDIA_API_KEY,
});

export async function POST(req: NextRequest) {
  try {
    const { assessment, studentAnswers, model } = await req.json();

    const selectedModel = model || 'meta/llama-3.3-70b-instruct';

    const systemPrompt = `You are an expert educational analyst who evaluates student performance, identifies learning gaps, and provides actionable feedback. You analyze assessment results with precision and provide detailed, constructive feedback.

ALWAYS respond with valid JSON only.`;

    const userPrompt = `Analyze this student's assessment performance:

ASSESSMENT: ${JSON.stringify(assessment?.title || 'Assessment')}
STUDENT ANSWERS: ${JSON.stringify(studentAnswers)}
ANSWER KEY: ${JSON.stringify(assessment?.answerKey || {})}

Return ONLY valid JSON:
{
  "score": 75,
  "percentage": 75,
  "grade": "B",
  "performance": "proficient",
  "totalCorrect": 15,
  "totalQuestions": 20,
  "timeSpent": 25,
  "strengths": ["Area of strength 1", "Area of strength 2"],
  "weaknesses": ["Area needing improvement 1", "Area needing improvement 2"],
  "questionAnalysis": [
    {
      "questionId": "q1",
      "correct": true,
      "studentAnswer": "A",
      "correctAnswer": "A",
      "points": 5,
      "feedback": "Well done!",
      "conceptGap": null
    }
  ],
  "conceptMastery": {
    "concept1": {"mastered": true, "score": 90},
    "concept2": {"mastered": false, "score": 45}
  },
  "bloomsPerformance": {
    "remember": 90,
    "understand": 80,
    "apply": 70,
    "analyze": 60,
    "evaluate": 50,
    "create": 40
  },
  "recommendations": [
    {
      "priority": "high",
      "area": "Topic area",
      "suggestion": "Specific actionable recommendation",
      "resources": ["Resource 1", "Resource 2"]
    }
  ],
  "nextSteps": ["Next step 1", "Next step 2"],
  "motivationalMessage": "Encouraging, personalized message for the student",
  "parentReport": "Summary suitable for parent/guardian communication"
}`;

    const completion = await client.chat.completions.create({
      model: selectedModel,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      max_tokens: 3000,
      temperature: 0.4,
    });

    const content = completion.choices[0]?.message?.content || '';
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No valid JSON in response');

    const analysis = JSON.parse(jsonMatch[0]);

    return NextResponse.json({ success: true, analysis, model: selectedModel });
  } catch (error: any) {
    console.error('Analyze error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

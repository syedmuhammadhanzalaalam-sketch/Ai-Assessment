import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

export const runtime = 'nodejs';
export const maxDuration = 60;

export const NVIDIA_MODELS: Record<string, { name: string; description: string; icon: string; strength: string }> = {
  'meta/llama-3.3-70b-instruct': {
    name: 'Llama 3.3 70B',
    description: "Meta's flagship — excellent for structured, detailed assessments",
    icon: '🦙',
    strength: 'Comprehensive & Detailed',
  },
  'nvidia/llama-3.1-nemotron-70b-instruct': {
    name: 'Nemotron 70B',
    description: 'NVIDIA-optimized model with superior reasoning capabilities',
    icon: '⚡',
    strength: 'Advanced Reasoning',
  },
  'mistralai/mixtral-8x7b-instruct-v0.1': {
    name: 'Mixtral 8x7B',
    description: 'Mixture-of-experts — fast, capable, and versatile',
    icon: '🌪️',
    strength: 'Speed & Efficiency',
  },
  'microsoft/phi-3-medium-128k-instruct': {
    name: 'Phi-3 Medium 128K',
    description: "Microsoft's compact powerhouse with a huge context window",
    icon: '🔬',
    strength: 'Large Context & Precision',
  },
  'google/gemma-2-27b-it': {
    name: 'Gemma 2 27B',
    description: "Google's open model optimized for instruction following",
    icon: '💎',
    strength: 'Creative & Diverse Questions',
  },
};

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.NVIDIA_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { success: false, error: 'NVIDIA API key not configured. Please add NVIDIA_API_KEY to your environment variables.' },
        { status: 500 }
      );
    }

    // Initialize client inside the handler so env vars are always loaded
    const client = new OpenAI({
      baseURL: 'https://integrate.api.nvidia.com/v1',
      apiKey,
    });

    const body = await req.json();
    const {
      subject, topic, gradeLevel, difficulty,
      questionTypes, numberOfQuestions, model,
      learningObjectives, additionalContext,
      bloomsLevel, timeLimit,
    } = body;

    const selectedModel = model || 'meta/llama-3.3-70b-instruct';
    const questionTypesStr = Array.isArray(questionTypes) ? questionTypes.join(', ') : questionTypes;

    const systemPrompt = `You are an expert educational assessment creator and curriculum designer with deep expertise in pedagogy, cognitive science, and educational psychology. You create professional, rigorous, pedagogically sound assessments that accurately measure student learning.

CRITICAL: Always respond with valid JSON only. No markdown code blocks, no backticks, no extra text — pure raw JSON starting with { and ending with }.`;

    const userPrompt = `Create a comprehensive educational assessment with these specifications:

SUBJECT: ${subject}
TOPIC: ${topic}
GRADE LEVEL: ${gradeLevel}
DIFFICULTY: ${difficulty}
QUESTION TYPES: ${questionTypesStr}
NUMBER OF QUESTIONS: ${numberOfQuestions}
${bloomsLevel ? `BLOOM'S TAXONOMY LEVEL: ${bloomsLevel}` : ''}
${timeLimit ? `TIME LIMIT: ${timeLimit} minutes` : ''}
${learningObjectives ? `LEARNING OBJECTIVES: ${learningObjectives}` : ''}
${additionalContext ? `ADDITIONAL CONTEXT: ${additionalContext}` : ''}

Return ONLY valid JSON with this exact structure (no markdown, no backticks):
{
  "title": "Assessment title",
  "subject": "${subject}",
  "topic": "${topic}",
  "gradeLevel": "${gradeLevel}",
  "difficulty": "${difficulty}",
  "estimatedTime": ${timeLimit || 30},
  "totalPoints": 100,
  "learningObjectives": ["obj1", "obj2", "obj3"],
  "instructions": "Clear student instructions",
  "sections": [
    {
      "id": "s1",
      "title": "Section Title",
      "type": "multiple_choice",
      "instructions": "Answer all questions",
      "points": 50,
      "questions": [
        {
          "id": "q1",
          "type": "multiple_choice",
          "question": "Question text here",
          "points": 5,
          "bloomsLevel": "Apply",
          "difficulty": "medium",
          "options": ["A. Option 1", "B. Option 2", "C. Option 3", "D. Option 4"],
          "correctAnswer": "B",
          "explanation": "Detailed explanation",
          "commonMistakes": ["Mistake 1", "Mistake 2"],
          "hint": "Hint for struggling students",
          "tags": ["concept1"]
        }
      ]
    }
  ],
  "rubric": {
    "excellent": "90-100: Demonstrates mastery",
    "proficient": "75-89: Shows solid understanding",
    "developing": "60-74: Partial understanding",
    "beginning": "Below 60: Needs significant support"
  },
  "answerKey": {
    "q1": {"answer": "B", "explanation": "Full explanation"}
  },
  "teacherNotes": "Important notes for the teacher",
  "differentiationSuggestions": {
    "advanced": "Extensions for advanced learners",
    "struggling": "Scaffolds for struggling students",
    "ell": "Support for English language learners"
  },
  "assessmentAnalytics": {
    "cognitiveDistribution": {"remember": 20, "understand": 25, "apply": 25, "analyze": 15, "evaluate": 10, "create": 5},
    "difficultyDistribution": {"easy": 30, "medium": 50, "hard": 20},
    "estimatedCompletionTime": ${timeLimit || 30},
    "reliabilityScore": 88
  }
}`;

    const completion = await client.chat.completions.create({
      model: selectedModel,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      max_tokens: 4096,
      temperature: 0.7,
    });

    const content = completion.choices[0]?.message?.content || '';
    
    // Strip markdown code blocks if model wraps in them
    const cleaned = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error(`Model returned invalid JSON. Raw response: ${content.substring(0, 200)}`);
    }

    const assessment = JSON.parse(jsonMatch[0]);

    return NextResponse.json({
      success: true,
      assessment,
      model: selectedModel,
      modelInfo: NVIDIA_MODELS[selectedModel],
      usage: completion.usage,
    });

  } catch (error: any) {
    console.error('Assessment generation error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to generate assessment' },
      { status: 500 }
    );
  }
}

'use client';

import { useState } from 'react';

interface Question {
  id: string;
  type: string;
  question: string;
  points: number;
  bloomsLevel: string;
  difficulty: string;
  options?: string[];
  correctAnswer?: string;
  explanation?: string;
  commonMistakes?: string[];
  hint?: string;
  tags?: string[];
}

interface Section {
  id: string;
  title: string;
  type: string;
  instructions?: string;
  points: number;
  questions: Question[];
}

interface Assessment {
  title: string;
  subject: string;
  topic: string;
  gradeLevel: string;
  difficulty: string;
  estimatedTime: number;
  totalPoints: number;
  learningObjectives: string[];
  instructions: string;
  sections: Section[];
  rubric: Record<string, string>;
  answerKey: Record<string, { answer: string; explanation: string }>;
  teacherNotes?: string;
  differentiationSuggestions?: Record<string, string>;
  assessmentAnalytics?: {
    cognitiveDistribution: Record<string, number>;
    difficultyDistribution: Record<string, number>;
    estimatedCompletionTime: number;
    reliabilityScore: number;
  };
}

interface Props {
  assessment: Assessment;
  modelInfo?: { name: string; icon: string; strength: string };
  onTakeTest?: () => void;
  onSolve?: (question: Question) => void;
}

const difficultyColors: Record<string, string> = {
  easy: '#10b981',
  medium: '#f59e0b',
  hard: '#f43f5e',
};

const bloomsColors: Record<string, string> = {
  Remember: '#6366f1',
  Understand: '#3b82f6',
  Apply: '#10b981',
  Analyze: '#f59e0b',
  Evaluate: '#f97316',
  Create: '#ec4899',
};

export default function AssessmentDisplay({ assessment, modelInfo, onTakeTest, onSolve }: Props) {
  const [activeSection, setActiveSection] = useState(0);
  const [showAnswers, setShowAnswers] = useState(false);
  const [expandedQuestion, setExpandedQuestion] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'questions' | 'analytics' | 'rubric' | 'teacher'>('questions');

  const totalQuestions = assessment.sections?.reduce((acc, s) => acc + (s.questions?.length || 0), 0) || 0;
  const analytics = assessment.assessmentAnalytics;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Header */}
      <div
        style={{
          background: 'linear-gradient(135deg, rgba(0,212,255,0.08), rgba(124,58,237,0.08))',
          border: '1px solid #1e2d47',
          borderRadius: '16px',
          padding: '1.5rem',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div style={{ position: 'absolute', top: 0, right: 0, width: '200px', height: '200px', background: 'radial-gradient(circle, rgba(0,212,255,0.08) 0%, transparent 70%)', borderRadius: '50%' }} />
        
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#8ba0bc', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                Assessment Generated
              </span>
              {modelInfo && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', padding: '0.2rem 0.6rem', borderRadius: '100px', background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.3)', fontSize: '0.7rem', color: '#00d4ff', fontWeight: 600 }}>
                  {modelInfo.icon} {modelInfo.name}
                </span>
              )}
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', padding: '0.2rem 0.6rem', borderRadius: '100px', background: `rgba(${assessment.difficulty === 'hard' ? '244,63,94' : assessment.difficulty === 'medium' ? '245,158,11' : '16,185,129'},0.1)`, border: `1px solid rgba(${assessment.difficulty === 'hard' ? '244,63,94' : assessment.difficulty === 'medium' ? '245,158,11' : '16,185,129'},0.3)`, fontSize: '0.7rem', color: difficultyColors[assessment.difficulty] || '#8ba0bc', fontWeight: 600, textTransform: 'capitalize' }}>
                {assessment.difficulty}
              </span>
            </div>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 700, color: '#e8edf5', lineHeight: 1.2, marginBottom: '0.5rem' }}>
              {assessment.title}
            </h2>
            <p style={{ fontSize: '0.9rem', color: '#8ba0bc' }}>
              {assessment.subject} · {assessment.topic} · Grade {assessment.gradeLevel}
            </p>
          </div>
          
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            {[
              { label: 'Questions', value: totalQuestions, color: '#00d4ff' },
              { label: 'Points', value: assessment.totalPoints, color: '#7c3aed' },
              { label: 'Minutes', value: assessment.estimatedTime, color: '#10b981' },
            ].map((stat) => (
              <div key={stat.label} style={{ textAlign: 'center', background: 'rgba(10,14,26,0.6)', padding: '0.75rem 1rem', borderRadius: '10px', border: '1px solid #1e2d47', minWidth: '70px' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: 700, color: stat.color }}>{stat.value}</div>
                <div style={{ fontSize: '0.7rem', color: '#8ba0bc', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Learning objectives */}
        {assessment.learningObjectives?.length > 0 && (
          <div style={{ marginTop: '1rem', display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {assessment.learningObjectives.map((obj, i) => (
              <span key={i} style={{ fontSize: '0.75rem', padding: '0.25rem 0.75rem', borderRadius: '6px', background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.2)', color: '#a78bfa' }}>
                {obj}
              </span>
            ))}
          </div>
        )}

        {/* Actions */}
        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
          {onTakeTest && (
            <button
              onClick={onTakeTest}
              style={{
                background: 'linear-gradient(135deg, #00d4ff, #0094b3)',
                color: '#0a0e1a',
                fontWeight: 700,
                padding: '0.65rem 1.25rem',
                borderRadius: '8px',
                border: 'none',
                cursor: 'pointer',
                fontSize: '0.85rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
              }}
            >
              ▶ Take Assessment
            </button>
          )}
          <button
            onClick={() => setShowAnswers(!showAnswers)}
            style={{
              background: showAnswers ? 'rgba(16,185,129,0.15)' : 'transparent',
              color: showAnswers ? '#10b981' : '#8ba0bc',
              border: `1px solid ${showAnswers ? '#10b981' : '#1e2d47'}`,
              padding: '0.65rem 1.25rem',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '0.85rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontFamily: 'Space Grotesk, sans-serif',
            }}
          >
            {showAnswers ? '🔒 Hide Answers' : '🔓 Show Answers'}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', borderBottom: '1px solid #1e2d47', paddingBottom: '0' }}>
        {(['questions', 'analytics', 'rubric', 'teacher'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: '0.6rem 1rem',
              border: 'none',
              background: 'none',
              cursor: 'pointer',
              fontSize: '0.85rem',
              fontWeight: 500,
              fontFamily: 'Space Grotesk, sans-serif',
              color: activeTab === tab ? '#00d4ff' : '#8ba0bc',
              borderBottom: activeTab === tab ? '2px solid #00d4ff' : '2px solid transparent',
              marginBottom: '-1px',
              textTransform: 'capitalize',
              transition: 'all 0.2s',
            }}
          >
            {tab === 'questions' && '📝 '}{tab === 'analytics' && '📊 '}{tab === 'rubric' && '⭐ '}{tab === 'teacher' && '👩‍🏫 '}
            {tab}
          </button>
        ))}
      </div>

      {/* Questions Tab */}
      {activeTab === 'questions' && (
        <div style={{ display: 'flex', gap: '1rem' }}>
          {/* Section nav */}
          {assessment.sections?.length > 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', minWidth: '160px' }}>
              {assessment.sections.map((section, i) => (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(i)}
                  style={{
                    padding: '0.75rem',
                    borderRadius: '8px',
                    border: `1px solid ${activeSection === i ? '#00d4ff' : '#1e2d47'}`,
                    background: activeSection === i ? 'rgba(0,212,255,0.08)' : 'rgba(19,25,41,0.6)',
                    cursor: 'pointer',
                    textAlign: 'left',
                    fontFamily: 'Space Grotesk, sans-serif',
                    transition: 'all 0.2s',
                  }}
                >
                  <div style={{ fontSize: '0.75rem', fontWeight: 600, color: activeSection === i ? '#00d4ff' : '#e8edf5' }}>{section.title}</div>
                  <div style={{ fontSize: '0.65rem', color: '#8ba0bc', marginTop: '0.2rem' }}>{section.questions?.length || 0} questions · {section.points}pts</div>
                </button>
              ))}
            </div>
          )}

          {/* Questions */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {assessment.sections?.[activeSection]?.questions?.map((q, qi) => (
              <QuestionCard
                key={q.id}
                question={q}
                index={qi}
                showAnswer={showAnswers}
                expanded={expandedQuestion === q.id}
                onToggle={() => setExpandedQuestion(expandedQuestion === q.id ? null : q.id)}
                onSolve={onSolve ? () => onSolve(q) : undefined}
                answerKey={assessment.answerKey?.[q.id]}
              />
            ))}
          </div>
        </div>
      )}

      {/* Analytics Tab */}
      {activeTab === 'analytics' && analytics && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
          <AnalyticsCard title="Bloom's Taxonomy Distribution" data={analytics.cognitiveDistribution} colorMap={bloomsColors} />
          <AnalyticsCard title="Difficulty Distribution" data={analytics.difficultyDistribution} colorMap={difficultyColors} />
          <div style={{ background: '#131929', border: '1px solid #1e2d47', borderRadius: '12px', padding: '1.25rem' }}>
            <h4 style={{ fontSize: '0.85rem', fontWeight: 600, color: '#8ba0bc', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '1rem' }}>Assessment Quality</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <MetricRow label="Reliability Score" value={analytics.reliabilityScore} max={100} color="#00d4ff" />
              <MetricRow label="Estimated Time" value={analytics.estimatedCompletionTime} max={120} color="#7c3aed" suffix="min" />
              <MetricRow label="Total Questions" value={totalQuestions} max={50} color="#10b981" />
              <MetricRow label="Total Points" value={assessment.totalPoints} max={200} color="#f59e0b" />
            </div>
          </div>
        </div>
      )}

      {/* Rubric Tab */}
      {activeTab === 'rubric' && assessment.rubric && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
          {Object.entries(assessment.rubric).map(([level, desc]) => {
            const colors: Record<string, { bg: string; border: string; text: string; label: string }> = {
              excellent: { bg: 'rgba(16,185,129,0.08)', border: '#10b981', text: '#10b981', label: '🏆 Excellent' },
              proficient: { bg: 'rgba(0,212,255,0.08)', border: '#00d4ff', text: '#00d4ff', label: '✅ Proficient' },
              developing: { bg: 'rgba(245,158,11,0.08)', border: '#f59e0b', text: '#f59e0b', label: '📈 Developing' },
              beginning: { bg: 'rgba(244,63,94,0.08)', border: '#f43f5e', text: '#f43f5e', label: '🌱 Beginning' },
            };
            const c = colors[level] || colors.developing;
            return (
              <div key={level} style={{ background: c.bg, border: `1px solid ${c.border}`, borderRadius: '12px', padding: '1.25rem' }}>
                <div style={{ fontSize: '0.9rem', fontWeight: 700, color: c.text, marginBottom: '0.5rem' }}>{c.label}</div>
                <p style={{ fontSize: '0.85rem', color: '#8ba0bc', lineHeight: 1.6 }}>{desc}</p>
              </div>
            );
          })}
          {assessment.differentiationSuggestions && (
            <div style={{ gridColumn: '1/-1', background: '#131929', border: '1px solid #1e2d47', borderRadius: '12px', padding: '1.25rem' }}>
              <h4 style={{ fontSize: '0.85rem', fontWeight: 700, color: '#e8edf5', marginBottom: '1rem' }}>Differentiation Strategies</h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem' }}>
                {Object.entries(assessment.differentiationSuggestions).map(([group, suggestion]) => (
                  <div key={group} style={{ background: '#0f1525', borderRadius: '8px', padding: '0.875rem' }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#7c3aed', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.4rem' }}>{group}</div>
                    <p style={{ fontSize: '0.8rem', color: '#8ba0bc', lineHeight: 1.5 }}>{suggestion}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Teacher Tab */}
      {activeTab === 'teacher' && (
        <div style={{ background: '#131929', border: '1px solid #1e2d47', borderRadius: '12px', padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <span style={{ fontSize: '1.25rem' }}>👩‍🏫</span>
            <h4 style={{ fontSize: '1rem', fontWeight: 600, color: '#e8edf5' }}>Teacher Notes</h4>
          </div>
          <p style={{ fontSize: '0.9rem', color: '#8ba0bc', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
            {assessment.teacherNotes || 'No teacher notes available for this assessment.'}
          </p>
          {assessment.instructions && (
            <div style={{ marginTop: '1.25rem', padding: '1rem', background: 'rgba(0,212,255,0.05)', borderRadius: '8px', borderLeft: '3px solid #00d4ff' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#00d4ff', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.5rem' }}>Student Instructions</div>
              <p style={{ fontSize: '0.875rem', color: '#8ba0bc', lineHeight: 1.6 }}>{assessment.instructions}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function QuestionCard({ question, index, showAnswer, expanded, onToggle, onSolve, answerKey }: {
  question: Question;
  index: number;
  showAnswer: boolean;
  expanded: boolean;
  onToggle: () => void;
  onSolve?: () => void;
  answerKey?: { answer: string; explanation: string };
}) {
  const bloomsColors: Record<string, string> = {
    Remember: '#6366f1', Understand: '#3b82f6', Apply: '#10b981',
    Analyze: '#f59e0b', Evaluate: '#f97316', Create: '#ec4899',
  };
  const diffColors: Record<string, string> = { easy: '#10b981', medium: '#f59e0b', hard: '#f43f5e' };

  return (
    <div style={{ background: '#131929', border: '1px solid #1e2d47', borderRadius: '12px', overflow: 'hidden', transition: 'all 0.2s' }}>
      <div
        onClick={onToggle}
        style={{ padding: '1rem 1.25rem', cursor: 'pointer', display: 'flex', alignItems: 'flex-start', gap: '1rem' }}
      >
        <div style={{ width: 32, height: 32, borderRadius: '8px', background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: '0.85rem', fontWeight: 700, color: '#00d4ff' }}>
          {index + 1}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.65rem', padding: '0.15rem 0.5rem', borderRadius: '100px', background: `rgba(99,102,241,0.1)`, border: `1px solid rgba(99,102,241,0.3)`, color: bloomsColors[question.bloomsLevel] || '#a78bfa', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              {question.bloomsLevel}
            </span>
            <span style={{ fontSize: '0.65rem', padding: '0.15rem 0.5rem', borderRadius: '100px', background: `rgba(${question.difficulty === 'hard' ? '244,63,94' : question.difficulty === 'medium' ? '245,158,11' : '16,185,129'},0.1)`, border: `1px solid rgba(${question.difficulty === 'hard' ? '244,63,94' : question.difficulty === 'medium' ? '245,158,11' : '16,185,129'},0.3)`, color: diffColors[question.difficulty] || '#8ba0bc', fontWeight: 600, textTransform: 'capitalize' }}>
              {question.difficulty}
            </span>
            <span style={{ fontSize: '0.65rem', color: '#4a607a', marginLeft: 'auto' }}>{question.points}pts</span>
          </div>
          <p style={{ fontSize: '0.9rem', color: '#e8edf5', lineHeight: 1.5 }}>{question.question}</p>
        </div>
        <span style={{ color: '#4a607a', fontSize: '1rem', flexShrink: 0 }}>{expanded ? '▲' : '▼'}</span>
      </div>

      {expanded && (
        <div style={{ borderTop: '1px solid #1e2d47', padding: '1rem 1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {/* Options */}
          {question.options && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              {question.options.map((opt, oi) => {
                const letter = opt.charAt(0);
                const isCorrect = showAnswer && (answerKey?.answer === letter || question.correctAnswer === letter);
                return (
                  <div key={oi} style={{ padding: '0.6rem 0.875rem', borderRadius: '8px', background: isCorrect ? 'rgba(16,185,129,0.1)' : 'rgba(10,14,26,0.6)', border: `1px solid ${isCorrect ? '#10b981' : '#1e2d47'}`, fontSize: '0.875rem', color: isCorrect ? '#10b981' : '#8ba0bc', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    {isCorrect && <span>✓</span>}
                    {opt}
                  </div>
                );
              })}
            </div>
          )}

          {/* Answer reveal */}
          {showAnswer && (answerKey || question.explanation) && (
            <div style={{ background: 'rgba(0,212,255,0.05)', border: '1px solid rgba(0,212,255,0.2)', borderRadius: '8px', padding: '0.875rem' }}>
              <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#00d4ff', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.4rem' }}>
                ✓ Correct Answer: {answerKey?.answer || question.correctAnswer}
              </div>
              <p style={{ fontSize: '0.825rem', color: '#8ba0bc', lineHeight: 1.6 }}>
                {answerKey?.explanation || question.explanation}
              </p>
            </div>
          )}

          {/* Hint */}
          {question.hint && (
            <div style={{ background: 'rgba(245,158,11,0.05)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: '8px', padding: '0.75rem' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#f59e0b' }}>💡 Hint: </span>
              <span style={{ fontSize: '0.8rem', color: '#8ba0bc' }}>{question.hint}</span>
            </div>
          )}

          {/* Common mistakes */}
          {(question.commonMistakes?.length ?? 0) > 0 && (
            <div>
              <div style={{ fontSize: '0.7rem', fontWeight: 600, color: '#f43f5e', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.4rem' }}>Common Mistakes to Avoid</div>
              {question.commonMistakes!.map((m, i) => (
                <div key={i} style={{ fontSize: '0.8rem', color: '#8ba0bc', padding: '0.2rem 0', paddingLeft: '0.75rem', borderLeft: '2px solid #f43f5e' }}>✗ {m}</div>
              ))}
            </div>
          )}

          {/* Solve button */}
          {onSolve && (
            <button
              onClick={onSolve}
              style={{ alignSelf: 'flex-start', padding: '0.5rem 1rem', borderRadius: '8px', background: 'linear-gradient(135deg, rgba(124,58,237,0.2), rgba(0,212,255,0.1))', border: '1px solid rgba(124,58,237,0.4)', color: '#a78bfa', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600, fontFamily: 'Space Grotesk, sans-serif' }}
            >
              🧠 AI Solve This Problem
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function AnalyticsCard({ title, data, colorMap }: { title: string; data: Record<string, number>; colorMap: Record<string, string> }) {
  const total = Object.values(data).reduce((a, b) => a + b, 0);
  return (
    <div style={{ background: '#131929', border: '1px solid #1e2d47', borderRadius: '12px', padding: '1.25rem' }}>
      <h4 style={{ fontSize: '0.85rem', fontWeight: 600, color: '#8ba0bc', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '1rem' }}>{title}</h4>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
        {Object.entries(data).map(([key, val]) => (
          <div key={key}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.2rem' }}>
              <span style={{ fontSize: '0.8rem', color: colorMap[key] || '#8ba0bc', textTransform: 'capitalize', fontWeight: 500 }}>{key}</span>
              <span style={{ fontSize: '0.75rem', color: '#4a607a' }}>{val}%</span>
            </div>
            <div style={{ height: 6, background: '#0f1525', borderRadius: '100px', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${val}%`, background: colorMap[key] || '#00d4ff', borderRadius: '100px', transition: 'width 0.8s ease' }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function MetricRow({ label, value, max, color, suffix }: { label: string; value: number; max: number; color: string; suffix?: string }) {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
        <span style={{ fontSize: '0.8rem', color: '#8ba0bc' }}>{label}</span>
        <span style={{ fontSize: '0.8rem', fontWeight: 600, color }}>{value}{suffix || ''}</span>
      </div>
      <div style={{ height: 6, background: '#0f1525', borderRadius: '100px', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${Math.min(100, (value / max) * 100)}%`, background: color, borderRadius: '100px' }} />
      </div>
    </div>
  );
}

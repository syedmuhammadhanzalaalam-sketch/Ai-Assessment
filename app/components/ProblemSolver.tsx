'use client';

interface Step {
  stepNumber: number;
  title: string;
  explanation: string;
  calculation?: string;
  result?: string;
  tip?: string;
}

interface Solution {
  problem: string;
  subject: string;
  finalAnswer: string;
  difficulty: string;
  estimatedTime: number;
  steps: Step[];
  keyConcepts: string[];
  commonMistakes: string[];
  alternativeApproaches: { name: string; description: string; whenToUse: string }[];
  relatedProblems: string[];
  practiceProblems: { problem: string; difficulty: string; answer: string; hint: string }[];
  conceptExplanation: string;
  realWorldApplication: string;
  prerequisiteKnowledge: string[];
}

interface Props {
  solution: Solution;
  onClose?: () => void;
}

export default function ProblemSolver({ solution, onClose }: Props) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', animation: 'appear 0.4s ease forwards' }}>
      {/* Header */}
      <div style={{ background: 'linear-gradient(135deg, rgba(124,58,237,0.12), rgba(0,212,255,0.08))', border: '1px solid #2a3f5f', borderRadius: '14px', padding: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
        <div>
          <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#7c3aed', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.5rem' }}>🧠 AI Problem Solver</div>
          <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#e8edf5', lineHeight: 1.4, marginBottom: '0.75rem' }}>{solution.problem}</h3>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.7rem', padding: '0.2rem 0.6rem', borderRadius: '100px', background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.3)', color: '#00d4ff', fontWeight: 600 }}>{solution.subject}</span>
            <span style={{ fontSize: '0.7rem', padding: '0.2rem 0.6rem', borderRadius: '100px', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', color: '#10b981', fontWeight: 600 }}>~{solution.estimatedTime} min</span>
          </div>
        </div>
        {onClose && (
          <button onClick={onClose} style={{ background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.3)', color: '#f43f5e', width: 32, height: 32, borderRadius: '8px', cursor: 'pointer', fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>✕</button>
        )}
      </div>

      {/* Final Answer */}
      <div style={{ background: 'rgba(16,185,129,0.08)', border: '2px solid #10b981', borderRadius: '12px', padding: '1.25rem' }}>
        <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#10b981', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.5rem' }}>✅ Final Answer</div>
        <p style={{ fontSize: '1.1rem', fontWeight: 600, color: '#e8edf5', lineHeight: 1.5 }}>{solution.finalAnswer}</p>
      </div>

      {/* Step-by-step */}
      {solution.steps?.length > 0 && (
        <div style={{ background: '#131929', border: '1px solid #1e2d47', borderRadius: '12px', padding: '1.25rem' }}>
          <h4 style={{ fontSize: '0.85rem', fontWeight: 700, color: '#8ba0bc', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '1rem' }}>Step-by-Step Solution</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
            {solution.steps.map((step, i) => (
              <div key={i} style={{ display: 'flex', gap: '1rem', paddingBottom: i < solution.steps.length - 1 ? '1.25rem' : 0, position: 'relative' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
                  <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg, #00d4ff, #7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 700, color: '#0a0e1a', flexShrink: 0 }}>{step.stepNumber}</div>
                  {i < solution.steps.length - 1 && <div style={{ width: 2, flex: 1, background: 'linear-gradient(to bottom, #2a3f5f, transparent)', marginTop: '4px' }} />}
                </div>
                <div style={{ flex: 1 }}>
                  <h5 style={{ fontSize: '0.9rem', fontWeight: 600, color: '#e8edf5', marginBottom: '0.4rem' }}>{step.title}</h5>
                  <p style={{ fontSize: '0.825rem', color: '#8ba0bc', lineHeight: 1.6, marginBottom: step.calculation ? '0.5rem' : 0 }}>{step.explanation}</p>
                  {step.calculation && (
                    <div style={{ background: '#0a0e1a', borderRadius: '6px', padding: '0.6rem 0.875rem', fontFamily: 'JetBrains Mono, monospace', fontSize: '0.8rem', color: '#00d4ff', marginBottom: '0.4rem', border: '1px solid #1e2d47' }}>{step.calculation}</div>
                  )}
                  {step.result && (
                    <div style={{ fontSize: '0.8rem', color: '#10b981', fontWeight: 600 }}>→ {step.result}</div>
                  )}
                  {step.tip && (
                    <div style={{ marginTop: '0.4rem', padding: '0.4rem 0.75rem', background: 'rgba(245,158,11,0.08)', borderRadius: '6px', borderLeft: '2px solid #f59e0b', fontSize: '0.775rem', color: '#f59e0b' }}>💡 {step.tip}</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Key Concepts */}
      {solution.keyConcepts?.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div style={{ background: '#131929', border: '1px solid #1e2d47', borderRadius: '12px', padding: '1rem' }}>
            <h4 style={{ fontSize: '0.8rem', fontWeight: 700, color: '#7c3aed', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.75rem' }}>Key Concepts</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              {solution.keyConcepts.map((c, i) => (
                <div key={i} style={{ fontSize: '0.825rem', color: '#8ba0bc', padding: '0.3rem 0', borderBottom: '1px solid #1e2d47', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ color: '#7c3aed', fontSize: '0.6rem' }}>◆</span>{c}
                </div>
              ))}
            </div>
          </div>
          <div style={{ background: '#131929', border: '1px solid #1e2d47', borderRadius: '12px', padding: '1rem' }}>
            <h4 style={{ fontSize: '0.8rem', fontWeight: 700, color: '#f43f5e', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.75rem' }}>Common Mistakes</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              {solution.commonMistakes?.map((m, i) => (
                <div key={i} style={{ fontSize: '0.825rem', color: '#8ba0bc', padding: '0.3rem 0', borderBottom: '1px solid #1e2d47', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ color: '#f43f5e', fontSize: '0.7rem' }}>✗</span>{m}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Real-world application */}
      {solution.realWorldApplication && (
        <div style={{ background: 'rgba(0,212,255,0.05)', border: '1px solid rgba(0,212,255,0.2)', borderRadius: '12px', padding: '1rem' }}>
          <h4 style={{ fontSize: '0.8rem', fontWeight: 700, color: '#00d4ff', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.5rem' }}>🌍 Real World Application</h4>
          <p style={{ fontSize: '0.875rem', color: '#8ba0bc', lineHeight: 1.6 }}>{solution.realWorldApplication}</p>
        </div>
      )}

      {/* Alternative approaches */}
      {solution.alternativeApproaches?.length > 0 && (
        <div style={{ background: '#131929', border: '1px solid #1e2d47', borderRadius: '12px', padding: '1rem' }}>
          <h4 style={{ fontSize: '0.8rem', fontWeight: 700, color: '#f59e0b', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.75rem' }}>Alternative Approaches</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {solution.alternativeApproaches.map((a, i) => (
              <div key={i} style={{ padding: '0.75rem', background: '#0f1525', borderRadius: '8px', borderLeft: '3px solid #f59e0b' }}>
                <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#e8edf5', marginBottom: '0.25rem' }}>{a.name}</div>
                <p style={{ fontSize: '0.8rem', color: '#8ba0bc', lineHeight: 1.5 }}>{a.description}</p>
                {a.whenToUse && <p style={{ fontSize: '0.75rem', color: '#f59e0b', marginTop: '0.3rem' }}>Best when: {a.whenToUse}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Practice problems */}
      {solution.practiceProblems?.length > 0 && (
        <div style={{ background: '#131929', border: '1px solid #1e2d47', borderRadius: '12px', padding: '1rem' }}>
          <h4 style={{ fontSize: '0.8rem', fontWeight: 700, color: '#10b981', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.75rem' }}>Practice Problems</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {solution.practiceProblems.map((p, i) => (
              <div key={i} style={{ padding: '0.75rem', background: '#0f1525', borderRadius: '8px' }}>
                <div style={{ fontSize: '0.85rem', color: '#e8edf5', marginBottom: '0.25rem' }}>{i + 1}. {p.problem}</div>
                <div style={{ fontSize: '0.75rem', color: '#4a607a' }}>Hint: {p.hint}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

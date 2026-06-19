'use client';

import { useState, useRef } from 'react';
import ModelSelector from './components/ModelSelector';
import AssessmentDisplay from './components/AssessmentDisplay';
import ProblemSolver from './components/ProblemSolver';

const QUESTION_TYPES = [
  { id: 'multiple_choice', label: 'Multiple Choice', icon: '☑' },
  { id: 'true_false', label: 'True/False', icon: '⊤' },
  { id: 'short_answer', label: 'Short Answer', icon: '✏' },
  { id: 'essay', label: 'Essay', icon: '📄' },
  { id: 'fill_blank', label: 'Fill in Blank', icon: '___' },
  { id: 'matching', label: 'Matching', icon: '↔' },
];

const GRADE_LEVELS = ['K', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', 'College', 'Graduate'];
const DIFFICULTIES = ['easy', 'medium', 'hard', 'mixed'];
const BLOOMS = ['Remember', 'Understand', 'Apply', 'Analyze', 'Evaluate', 'Create', 'Mixed'];

type Tab = 'create' | 'solve' | 'history';

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>('create');
  const [selectedModel, setSelectedModel] = useState('meta/llama-3.3-70b-instruct');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSolving, setIsSolving] = useState(false);
  const [assessment, setAssessment] = useState<any>(null);
  const [solution, setSolution] = useState<any>(null);
  const [error, setError] = useState('');
  const [solveError, setSolveError] = useState('');
  const [modelInfo, setModelInfo] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const resultRef = useRef<HTMLDivElement>(null);

  const [form, setForm] = useState({
    subject: '', topic: '', gradeLevel: '9', difficulty: 'medium',
    numberOfQuestions: 10, questionTypes: ['multiple_choice'],
    learningObjectives: '', additionalContext: '', bloomsLevel: 'Mixed', timeLimit: 30,
  });

  const [problemForm, setProblemForm] = useState({ problem: '', subject: '', gradeLevel: '9' });

  const updateForm = (key: string, value: any) => setForm(f => ({ ...f, [key]: value }));

  const toggleQType = (id: string) =>
    setForm(f => ({
      ...f,
      questionTypes: f.questionTypes.includes(id)
        ? f.questionTypes.filter(t => t !== id)
        : [...f.questionTypes, id],
    }));

  const handleGenerate = async () => {
    if (!form.subject || !form.topic) { setError('Please fill in Subject and Topic.'); return; }
    if (!form.questionTypes.length) { setError('Select at least one question type.'); return; }
    setError(''); setIsGenerating(true); setAssessment(null);
    try {
      const res = await fetch('/api/generate-assessment', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, model: selectedModel }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      setAssessment(data.assessment); setModelInfo(data.modelInfo);
      setHistory(h => [{ ...data.assessment, generatedAt: new Date().toISOString(), model: data.modelInfo?.name }, ...h].slice(0, 10));
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
    } catch (err: any) { setError(err.message || 'Generation failed. Try again.'); }
    finally { setIsGenerating(false); }
  };

  const handleSolve = async (prob?: string, subj?: string) => {
    const p = prob || problemForm.problem;
    if (!p) { setSolveError('Enter a problem to solve.'); return; }
    setSolveError(''); setIsSolving(true); setSolution(null);
    try {
      const res = await fetch('/api/solve', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ problem: p, subject: subj || problemForm.subject, gradeLevel: problemForm.gradeLevel, model: selectedModel }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      setSolution(data.solution);
    } catch (err: any) { setSolveError(err.message || 'Failed to solve.'); }
    finally { setIsSolving(false); }
  };

  const handleSolveQuestion = (q: any) => {
    setProblemForm(f => ({ ...f, problem: q.question, subject: form.subject }));
    setActiveTab('solve');
    setTimeout(() => handleSolve(q.question, form.subject), 150);
  };

  const C = { cyan: '#00d4ff', violet: '#7c3aed', emerald: '#10b981', amber: '#f59e0b', rose: '#f43f5e' };

  return (
    <div style={{ minHeight: '100vh', background: '#0a0e1a', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none', backgroundImage: 'linear-gradient(rgba(0,212,255,0.025) 1px,transparent 1px),linear-gradient(90deg,rgba(0,212,255,0.025) 1px,transparent 1px)', backgroundSize: '48px 48px' }} />
      <div style={{ position: 'fixed', top: -120, right: -120, width: 500, height: 500, background: 'radial-gradient(circle,rgba(124,58,237,0.07) 0%,transparent 70%)', borderRadius: '50%', zIndex: 0, pointerEvents: 'none' }} />
      <div style={{ position: 'fixed', bottom: -100, left: -100, width: 400, height: 400, background: 'radial-gradient(circle,rgba(0,212,255,0.05) 0%,transparent 70%)', borderRadius: '50%', zIndex: 0, pointerEvents: 'none' }} />

      <div style={{ position: 'relative', zIndex: 1, maxWidth: 1400, margin: '0 auto', padding: '0 1.5rem 4rem' }}>

        {/* HEADER */}
        <header style={{ padding: '2rem 0 1.5rem', borderBottom: '1px solid #1e2d47', marginBottom: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ width: 48, height: 48, borderRadius: '14px', background: 'linear-gradient(135deg,#00d4ff,#7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', boxShadow: '0 0 24px rgba(0,212,255,0.35)' }}>🎓</div>
            <div>
              <h1 style={{ fontSize: '1.5rem', fontWeight: 800, background: 'linear-gradient(135deg,#00d4ff,#7c3aed)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', lineHeight: 1 }}>EduAssess AI</h1>
              <p style={{ fontSize: '0.72rem', color: '#4a607a', marginTop: '0.2rem', letterSpacing: '0.05em' }}>AUTONOMOUS EDUCATIONAL ASSESSMENT CREATOR</p>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.4rem 0.875rem', background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.25)', borderRadius: '100px' }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#10b981', boxShadow: '0 0 6px #10b981', animation: 'blink 2s ease-in-out infinite' }} />
              <span style={{ fontSize: '0.72rem', color: '#10b981', fontWeight: 600, letterSpacing: '0.05em' }}>NVIDIA NIM ACTIVE</span>
            </div>
            {history.length > 0 && (
              <div style={{ padding: '0.4rem 0.875rem', background: 'rgba(0,212,255,0.06)', border: '1px solid rgba(0,212,255,0.15)', borderRadius: '100px', fontSize: '0.72rem', color: '#00d4ff' }}>{history.length} generated</div>
            )}
          </div>
        </header>

        {/* STATS */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: '1rem', marginBottom: '2rem' }}>
          {[
            { label: 'AI Models', val: '5', icon: '🤖', col: C.cyan, sub: 'NVIDIA NIM' },
            { label: 'Question Types', val: '6', icon: '📝', col: C.violet, sub: 'Assessment formats' },
            { label: 'Grade Levels', val: '15', icon: '🎓', col: C.emerald, sub: 'K–Graduate' },
            { label: "Bloom's Levels", val: '6', icon: '🧠', col: C.amber, sub: 'Cognitive depth' },
          ].map(s => (
            <div key={s.label} className="card-hover" style={{ background: '#131929', border: '1px solid #1e2d47', borderRadius: '12px', padding: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ width: 40, height: 40, borderRadius: '10px', background: `${s.col}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', flexShrink: 0 }}>{s.icon}</div>
              <div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: s.col, lineHeight: 1 }}>{s.val}</div>
                <div style={{ fontSize: '0.75rem', color: '#8ba0bc', fontWeight: 600 }}>{s.label}</div>
                <div style={{ fontSize: '0.65rem', color: '#4a607a' }}>{s.sub}</div>
              </div>
            </div>
          ))}
        </div>

        {/* NAV TABS */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          {[
            { id: 'create' as Tab, label: 'Create Assessment', icon: '📋' },
            { id: 'solve' as Tab, label: 'Problem Solver', icon: '🧠' },
            { id: 'history' as Tab, label: `History (${history.length})`, icon: '📚' },
          ].map(t => (
            <button key={t.id} onClick={() => setActiveTab(t.id)} style={{ padding: '0.7rem 1.2rem', borderRadius: '10px', border: `1px solid ${activeTab === t.id ? '#00d4ff' : '#1e2d47'}`, background: activeTab === t.id ? 'linear-gradient(135deg,rgba(0,212,255,0.12),rgba(124,58,237,0.08))' : '#131929', color: activeTab === t.id ? '#00d4ff' : '#8ba0bc', cursor: 'pointer', fontFamily: 'Space Grotesk,sans-serif', fontWeight: 600, fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.5rem', transition: 'all 0.2s', boxShadow: activeTab === t.id ? '0 0 16px rgba(0,212,255,0.1)' : 'none' }}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {/* CREATE TAB */}
        {activeTab === 'create' && (
          <div style={{ display: 'grid', gridTemplateColumns: '360px 1fr', gap: '1.5rem', alignItems: 'start' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', position: 'sticky', top: '1.5rem', maxHeight: 'calc(100vh - 160px)', overflowY: 'auto', paddingBottom: '1rem' }}>
              <Panel title="Assessment Details" icon="📋">
                <FG label="Subject *"><input className="input-field" placeholder="e.g. Mathematics, Biology, History..." value={form.subject} onChange={e => updateForm('subject', e.target.value)} /></FG>
                <FG label="Topic / Unit *"><input className="input-field" placeholder="e.g. Quadratic Equations, Photosynthesis..." value={form.topic} onChange={e => updateForm('topic', e.target.value)} /></FG>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <FG label="Grade"><select className="input-field" value={form.gradeLevel} onChange={e => updateForm('gradeLevel', e.target.value)}>{GRADE_LEVELS.map(g => <option key={g} value={g}>Grade {g}</option>)}</select></FG>
                  <FG label="Difficulty"><select className="input-field" value={form.difficulty} onChange={e => updateForm('difficulty', e.target.value)}>{DIFFICULTIES.map(d => <option key={d} value={d}>{d.charAt(0).toUpperCase() + d.slice(1)}</option>)}</select></FG>
                </div>
                <FG label={`Questions: ${form.numberOfQuestions}`}><input type="range" min={3} max={30} value={form.numberOfQuestions} onChange={e => updateForm('numberOfQuestions', +e.target.value)} style={{ width: '100%', accentColor: '#00d4ff' }} /></FG>
                <FG label={`Time Limit: ${form.timeLimit} min`}><input type="range" min={10} max={120} step={5} value={form.timeLimit} onChange={e => updateForm('timeLimit', +e.target.value)} style={{ width: '100%', accentColor: '#7c3aed' }} /></FG>
                <FG label="Bloom's Level"><select className="input-field" value={form.bloomsLevel} onChange={e => updateForm('bloomsLevel', e.target.value)}>{BLOOMS.map(b => <option key={b} value={b}>{b}</option>)}</select></FG>
              </Panel>

              <Panel title="Question Types" icon="📝">
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                  {QUESTION_TYPES.map(qt => {
                    const sel = form.questionTypes.includes(qt.id);
                    return <button key={qt.id} onClick={() => toggleQType(qt.id)} style={{ padding: '0.6rem 0.75rem', borderRadius: '8px', border: `1px solid ${sel ? '#00d4ff' : '#1e2d47'}`, background: sel ? 'rgba(0,212,255,0.1)' : 'rgba(19,25,41,0.6)', color: sel ? '#00d4ff' : '#8ba0bc', cursor: 'pointer', fontFamily: 'Space Grotesk,sans-serif', fontSize: '0.775rem', fontWeight: sel ? 600 : 400, textAlign: 'left', transition: 'all 0.15s', display: 'flex', alignItems: 'center', gap: '0.35rem' }}><span style={{ fontSize: '0.9rem' }}>{qt.icon}</span>{qt.label}</button>;
                  })}
                </div>
              </Panel>

              <Panel title="Advanced Options" icon="⚙️">
                <FG label="Learning Objectives"><textarea className="input-field" rows={2} placeholder="What should students demonstrate after this?" value={form.learningObjectives} onChange={e => updateForm('learningObjectives', e.target.value)} style={{ resize: 'vertical' }} /></FG>
                <FG label="Additional Context"><textarea className="input-field" rows={2} placeholder="Curriculum standards, topics to emphasize..." value={form.additionalContext} onChange={e => updateForm('additionalContext', e.target.value)} style={{ resize: 'vertical' }} /></FG>
              </Panel>

              <Panel title="AI Model — NVIDIA NIM" icon="🤖">
                <ModelSelector selected={selectedModel} onChange={setSelectedModel} />
              </Panel>

              {error && <div style={{ background: 'rgba(244,63,94,0.08)', border: '1px solid rgba(244,63,94,0.25)', borderRadius: '10px', padding: '0.875rem', fontSize: '0.85rem', color: '#f43f5e' }}>⚠ {error}</div>}

              <button onClick={handleGenerate} disabled={isGenerating} style={{ background: isGenerating ? 'rgba(0,212,255,0.15)' : 'linear-gradient(135deg,#00d4ff,#0094b3)', color: isGenerating ? '#00d4ff' : '#0a0e1a', fontWeight: 700, padding: '1rem 1.5rem', borderRadius: '10px', border: isGenerating ? '1px solid rgba(0,212,255,0.3)' : 'none', cursor: isGenerating ? 'not-allowed' : 'pointer', fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', fontFamily: 'Space Grotesk,sans-serif', boxShadow: isGenerating ? 'none' : '0 0 24px rgba(0,212,255,0.25)', letterSpacing: '0.02em' }}>
                {isGenerating ? <><Spinner color="#00d4ff" />Generating Assessment...</> : <>✨ Generate Assessment</>}
              </button>
            </div>

            <div ref={resultRef}>
              {!assessment && !isGenerating && <EmptyState icon="📋" title="Your assessment appears here" desc="Configure your assessment settings, choose an AI model, and click Generate. You'll get a complete assessment with questions, answer keys, rubrics, analytics, and teacher notes." tags={['Answer Keys', 'Bloom\'s Analytics', 'Rubrics', 'Differentiation', 'Teacher Notes', 'AI Solver']} />}
              {isGenerating && <LoadingState label="Crafting your assessment..." sublabel="AI is building questions, rubrics, and analytics" color="#00d4ff" />}
              {assessment && !isGenerating && <AssessmentDisplay assessment={assessment} modelInfo={modelInfo} onSolve={handleSolveQuestion} />}
            </div>
          </div>
        )}

        {/* SOLVE TAB */}
        {activeTab === 'solve' && (
          <div style={{ display: 'grid', gridTemplateColumns: '360px 1fr', gap: '1.5rem', alignItems: 'start' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', position: 'sticky', top: '1.5rem' }}>
              <Panel title="Problem Solver" icon="🧠">
                <FG label="Your Problem *"><textarea className="input-field" rows={6} placeholder="Paste any academic problem — math, science, history, literature, coding..." value={problemForm.problem} onChange={e => setProblemForm(f => ({ ...f, problem: e.target.value }))} style={{ resize: 'vertical' }} /></FG>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <FG label="Subject"><input className="input-field" placeholder="e.g. Algebra" value={problemForm.subject} onChange={e => setProblemForm(f => ({ ...f, subject: e.target.value }))} /></FG>
                  <FG label="Grade"><select className="input-field" value={problemForm.gradeLevel} onChange={e => setProblemForm(f => ({ ...f, gradeLevel: e.target.value }))}>{GRADE_LEVELS.map(g => <option key={g} value={g}>Grade {g}</option>)}</select></FG>
                </div>
              </Panel>

              <Panel title="AI Model" icon="🤖">
                <ModelSelector selected={selectedModel} onChange={setSelectedModel} />
              </Panel>

              {solveError && <div style={{ background: 'rgba(244,63,94,0.08)', border: '1px solid rgba(244,63,94,0.25)', borderRadius: '10px', padding: '0.875rem', fontSize: '0.85rem', color: '#f43f5e' }}>⚠ {solveError}</div>}

              <button onClick={() => handleSolve()} disabled={isSolving} style={{ background: isSolving ? 'rgba(124,58,237,0.15)' : 'linear-gradient(135deg,#7c3aed,#4f46e5)', color: isSolving ? '#a78bfa' : '#fff', fontWeight: 700, padding: '1rem 1.5rem', borderRadius: '10px', border: isSolving ? '1px solid rgba(124,58,237,0.3)' : 'none', cursor: isSolving ? 'not-allowed' : 'pointer', fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', fontFamily: 'Space Grotesk,sans-serif', boxShadow: isSolving ? 'none' : '0 0 24px rgba(124,58,237,0.25)', letterSpacing: '0.02em' }}>
                {isSolving ? <><Spinner color="#a78bfa" />Solving...</> : <>🧠 Solve Problem</>}
              </button>

              <Panel title="Quick Examples" icon="💡">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {[
                    { q: 'Solve for x: 2x² + 5x - 3 = 0', s: 'Algebra' },
                    { q: 'Explain the process of mitosis and its role in cell division', s: 'Biology' },
                    { q: 'What were the main causes of World War I?', s: 'History' },
                    { q: 'Find the derivative of f(x) = 3x³ - 2x² + 5x - 1', s: 'Calculus' },
                    { q: 'Analyze the themes in Shakespeare\'s Hamlet', s: 'Literature' },
                  ].map(ex => (
                    <button key={ex.q} onClick={() => setProblemForm({ problem: ex.q, subject: ex.s, gradeLevel: '10' })} style={{ padding: '0.6rem 0.75rem', borderRadius: '8px', border: '1px solid #1e2d47', background: 'rgba(10,14,26,0.6)', cursor: 'pointer', textAlign: 'left', fontFamily: 'Space Grotesk,sans-serif', fontSize: '0.775rem', color: '#8ba0bc', transition: 'border-color 0.15s' }}>
                      <span style={{ color: '#00d4ff', fontSize: '0.62rem', fontWeight: 700, display: 'block', marginBottom: '0.15rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{ex.s}</span>{ex.q}
                    </button>
                  ))}
                </div>
              </Panel>
            </div>

            <div>
              {!solution && !isSolving && <EmptyState icon="🧠" title="AI solves any academic problem" desc="Enter any problem from any subject. Get complete step-by-step solutions with explanations, common mistakes, real-world applications, and practice problems." tags={['Step-by-Step', 'Common Mistakes', 'Alternative Methods', 'Practice Problems', 'Real-World Context']} />}
              {isSolving && <LoadingState label="Solving your problem..." sublabel="Breaking down step by step" color="#7c3aed" />}
              {solution && !isSolving && <ProblemSolver solution={solution} onClose={() => setSolution(null)} />}
            </div>
          </div>
        )}

        {/* HISTORY TAB */}
        {activeTab === 'history' && (
          history.length === 0
            ? <EmptyState icon="📚" title="No assessments yet" desc="Generated assessments appear here for quick access and re-viewing." tags={[]} />
            : <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: '1rem' }}>
                {history.map((item, i) => (
                  <div key={i} className="card-hover" style={{ background: '#131929', border: '1px solid #1e2d47', borderRadius: '14px', padding: '1.25rem', cursor: 'pointer' }} onClick={() => { setAssessment(item); setActiveTab('create'); }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem', marginBottom: '0.75rem' }}>
                      <h3 style={{ fontSize: '0.9rem', fontWeight: 600, color: '#e8edf5', lineHeight: 1.3 }}>{item.title}</h3>
                      <span style={{ fontSize: '0.65rem', color: '#4a607a', flexShrink: 0 }}>#{history.length - i}</span>
                    </div>
                    <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                      <span style={{ fontSize: '0.7rem', padding: '0.2rem 0.6rem', borderRadius: '100px', background: 'rgba(0,212,255,0.07)', border: '1px solid rgba(0,212,255,0.18)', color: '#00d4ff' }}>{item.subject}</span>
                      <span style={{ fontSize: '0.7rem', padding: '0.2rem 0.6rem', borderRadius: '100px', background: 'rgba(124,58,237,0.07)', border: '1px solid rgba(124,58,237,0.18)', color: '#a78bfa' }}>Grade {item.gradeLevel}</span>
                    </div>
                    <div style={{ fontSize: '0.72rem', color: '#4a607a' }}>{item.generatedAt ? new Date(item.generatedAt).toLocaleString() : ''}{item.model ? ` · ${item.model}` : ''}</div>
                  </div>
                ))}
              </div>
        )}
      </div>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes appear { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes blink { 0%,100% { opacity: 1; } 50% { opacity: 0.3; } }
        .input-field { background: #131929; border: 1px solid #1e2d47; color: #e8edf5; padding: 0.7rem 0.875rem; border-radius: 8px; font-family: 'Space Grotesk',sans-serif; font-size: 0.875rem; transition: border-color 0.2s, box-shadow 0.2s; width: 100%; outline: none; }
        .input-field:focus { border-color: #00d4ff; box-shadow: 0 0 0 3px rgba(0,212,255,0.08); }
        .input-field::placeholder { color: #4a607a; }
        .card-hover { transition: all 0.25s ease; }
        .card-hover:hover { transform: translateY(-2px); border-color: rgba(0,212,255,0.4) !important; box-shadow: 0 8px 32px rgba(0,212,255,0.1); }
      `}</style>
    </div>
  );
}

function Spinner({ color }: { color: string }) {
  return <div style={{ width: 18, height: 18, border: `2px solid ${color}33`, borderTopColor: color, borderRadius: '50%', animation: 'spin 0.9s linear infinite', flexShrink: 0 }} />;
}

function Panel({ title, icon, children }: { title: string; icon: string; children: React.ReactNode }) {
  return (
    <div style={{ background: '#131929', border: '1px solid #1e2d47', borderRadius: '14px', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', paddingBottom: '0.75rem', borderBottom: '1px solid #1e2d47' }}>
        <span>{icon}</span>
        <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#8ba0bc', textTransform: 'uppercase', letterSpacing: '0.09em' }}>{title}</span>
      </div>
      {children}
    </div>
  );
}

function FG({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
      <label style={{ fontSize: '0.68rem', fontWeight: 700, color: '#8ba0bc', textTransform: 'uppercase', letterSpacing: '0.09em' }}>{label}</label>
      {children}
    </div>
  );
}

function EmptyState({ icon, title, desc, tags }: { icon: string; title: string; desc: string; tags: string[] }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 480, background: '#131929', border: '1px dashed #1e2d47', borderRadius: '16px', gap: '1rem', padding: '2.5rem', textAlign: 'center', animation: 'appear 0.4s ease' }}>
      <div style={{ fontSize: '3.5rem', opacity: 0.2 }}>{icon}</div>
      <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#4a607a' }}>{title}</h3>
      <p style={{ fontSize: '0.85rem', color: '#4a607a', maxWidth: 400, lineHeight: 1.7 }}>{desc}</p>
      {tags.length > 0 && <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'center', marginTop: '0.5rem' }}>{tags.map(t => <span key={t} style={{ padding: '0.25rem 0.75rem', borderRadius: '100px', background: 'rgba(0,212,255,0.04)', border: '1px solid rgba(0,212,255,0.08)', fontSize: '0.72rem', color: '#4a607a' }}>{t}</span>)}</div>}
    </div>
  );
}

function LoadingState({ label, sublabel, color }: { label: string; sublabel: string; color: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ background: `${color}08`, border: `1px solid ${color}25`, borderRadius: '16px', padding: '3rem', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.25rem', animation: 'appear 0.3s ease' }}>
        <div style={{ width: 60, height: 60, border: `3px solid ${color}22`, borderTopColor: color, borderRadius: '50%', animation: 'spin 1.2s linear infinite' }} />
        <div>
          <p style={{ color, fontWeight: 600, fontSize: '1rem' }}>{label}</p>
          <p style={{ color: '#4a607a', fontSize: '0.8rem', marginTop: '0.3rem' }}>{sublabel}</p>
        </div>
      </div>
      {[100, 80, 60].map((w, i) => <div key={i} style={{ height: i === 0 ? 100 : 72, borderRadius: '12px', background: 'linear-gradient(90deg,#131929 25%,#1a2235 50%,#131929 75%)', backgroundSize: '200% 100%', animation: 'shimmer 1.5s infinite' }} />)}
    </div>
  );
}

'use client';

interface Model {
  id: string;
  name: string;
  description: string;
  icon: string;
  strength: string;
}

const MODELS: Model[] = [
  {
    id: 'meta/llama-3.3-70b-instruct',
    name: 'Llama 3.3 70B',
    description: "Meta's flagship — best for detailed, structured assessments",
    icon: '🦙',
    strength: 'Comprehensive',
  },
  {
    id: 'nvidia/llama-3.1-nemotron-70b-instruct',
    name: 'Nemotron 70B',
    description: 'NVIDIA-optimized with superior logical reasoning',
    icon: '⚡',
    strength: 'Advanced Reasoning',
  },
  {
    id: 'mistralai/mixtral-8x7b-instruct-v0.1',
    name: 'Mixtral 8x7B',
    description: 'Mixture-of-experts — fast, versatile, efficient',
    icon: '🌪️',
    strength: 'Speed & Efficiency',
  },
  {
    id: 'microsoft/phi-3-medium-128k-instruct',
    name: 'Phi-3 Medium',
    description: "Microsoft's compact model with 128K context window",
    icon: '🔬',
    strength: 'Large Context',
  },
  {
    id: 'google/gemma-2-27b-it',
    name: 'Gemma 2 27B',
    description: "Google's open model — creative and diverse questions",
    icon: '💎',
    strength: 'Creative Diversity',
  },
];

interface ModelSelectorProps {
  selected: string;
  onChange: (id: string) => void;
}

export default function ModelSelector({ selected, onChange }: ModelSelectorProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 mb-4">
        <div
          style={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            background: '#00d4ff',
            boxShadow: '0 0 8px #00d4ff',
          }}
        />
        <span
          style={{
            fontSize: '0.75rem',
            fontWeight: 700,
            color: '#8ba0bc',
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
          }}
        >
          AI Model Selection — NVIDIA NIM
        </span>
      </div>
      <div className="grid grid-cols-1 gap-2">
        {MODELS.map((model) => {
          const isSelected = selected === model.id;
          return (
            <button
              key={model.id}
              onClick={() => onChange(model.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.875rem 1rem',
                borderRadius: '10px',
                border: `1px solid ${isSelected ? '#00d4ff' : '#1e2d47'}`,
                background: isSelected
                  ? 'linear-gradient(135deg, rgba(0,212,255,0.12), rgba(124,58,237,0.08))'
                  : 'rgba(19,25,41,0.6)',
                cursor: 'pointer',
                transition: 'all 0.2s',
                textAlign: 'left',
                width: '100%',
                boxShadow: isSelected ? '0 0 20px rgba(0,212,255,0.15)' : 'none',
              }}
            >
              <span style={{ fontSize: '1.5rem', lineHeight: 1, flexShrink: 0 }}>{model.icon}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
                  <span
                    style={{
                      fontSize: '0.9rem',
                      fontWeight: 600,
                      color: isSelected ? '#00d4ff' : '#e8edf5',
                    }}
                  >
                    {model.name}
                  </span>
                  <span
                    style={{
                      fontSize: '0.65rem',
                      fontWeight: 600,
                      padding: '0.15rem 0.5rem',
                      borderRadius: '100px',
                      background: isSelected ? 'rgba(0,212,255,0.2)' : 'rgba(139,160,188,0.1)',
                      color: isSelected ? '#00d4ff' : '#8ba0bc',
                      letterSpacing: '0.05em',
                      textTransform: 'uppercase',
                    }}
                  >
                    {model.strength}
                  </span>
                </div>
                <p style={{ fontSize: '0.75rem', color: '#8ba0bc', margin: 0 }}>{model.description}</p>
              </div>
              {isSelected && (
                <div
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: '50%',
                    background: '#00d4ff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path d="M2 6l3 3 5-5" stroke="#0a0e1a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

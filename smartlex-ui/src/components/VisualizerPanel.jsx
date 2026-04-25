import { useState, useEffect } from 'react';

export default function VisualizerPanel({ path, searchWord, isFound }) {
  const [visibleSteps, setVisibleSteps] = useState(0);

  // Animate the steps appearing one by one
  useEffect(() => {
    setVisibleSteps(0); // Reset animation on new search
    
    if (!path || path.length === 0) return;

    const timer = setInterval(() => {
      setVisibleSteps((prev) => {
        if (prev < path.length) {
          return prev + 1;
        } else {
          clearInterval(timer);
          return prev;
        }
      });
    }, 400); // 400ms delay between each step

    return () => clearInterval(timer);
  }, [path]);

  if (!path || path.length === 0) {
    return (
      <div className="comic-panel" style={{ padding: '30px', backgroundColor: '#ffffff', color: '#1f2937', minHeight: '400px' }}>
        <h2 style={{ fontSize: '2rem', color: '#111827', borderBottom: '2px solid #e5e7eb', paddingBottom: '10px' }}>
          ALGORITHM IN ACTION
        </h2>
        <p style={{ fontSize: '1.1rem', color: '#6b7280', fontStyle: 'italic', marginTop: '20px' }}>
          Waiting for AVL Traversal Data... Type a word to see the engine fire up!
        </p>
      </div>
    );
  }

  return (
    <div className="comic-panel" style={{ padding: '30px', backgroundColor: '#ffffff', color: '#1f2937', minHeight: '400px' }}>
      
      {/* Header & Big-O Metric */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderBottom: '2px solid #e5e7eb', paddingBottom: '10px', marginBottom: '20px' }}>
        <h2 style={{ fontSize: '2rem', color: '#111827', margin: 0 }}>
          ⚙️ AVL TRAVERSAL
        </h2>
        <div style={{ backgroundColor: '#f3f4f6', color: '#374151', padding: '5px 15px', borderRadius: '20px', fontSize: '1rem', fontWeight: '600', border: '1px solid #d1d5db' }}>
          O(log n)
        </div>
      </div>

      <div style={{ fontSize: '1rem', fontFamily: 'monospace' }}>
        {path.slice(0, visibleSteps).map((nodeWord, index) => {
          
          const isLastStep = index === path.length - 1;
          // Mimic C++ string comparison to show WHY it went left or right
          const direction = searchWord < nodeWord ? 'LEFT' : 'RIGHT';
          
          return (
            <div key={index} style={{ marginBottom: '15px' }}>
              
              {/* Draw the downward arrow for everything except the first node */}
              {index > 0 && (
                <div style={{ color: '#9ca3af', marginLeft: '20px', marginBottom: '15px', fontSize: '1.2rem' }}>
                  ↓
                </div>
              )}

              {/* The Action Node */}
              <div style={{ 
                backgroundColor: isLastStep && isFound ? '#ecfdf5' : (isLastStep && !isFound ? '#fef2f2' : '#f9fafb'),
                border: `1px solid ${isLastStep && isFound ? '#10b981' : (isLastStep && !isFound ? '#ef4444' : '#e5e7eb')}`,
                padding: '15px',
                borderRadius: '8px',
              }}>
                <div style={{ fontWeight: '600', color: '#4b5563', marginBottom: '5px' }}>
                  Step {index + 1}: Checking "{nodeWord}"
                </div>
                
                {isLastStep ? (
                  isFound ? (
                     <div style={{ color: '#047857', fontWeight: '600' }}>🎯 TARGET FOUND!</div>
                  ) : (
                    <div style={{ color: '#b91c1c', fontWeight: '600' }}>❌ DEAD END. Triggering Typo Algorithms...</div>
                  )
                ) : (
                  <div style={{ color: '#6b7280' }}>
                    "{searchWord}" {searchWord < nodeWord ? '<' : '>'} "{nodeWord}"<br/>
                    <span style={{ color: '#2563eb', fontWeight: '600' }}>→ Traversing {direction}...</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
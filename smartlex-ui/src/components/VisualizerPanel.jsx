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
      <div className="comic-panel" style={{ padding: '30px', backgroundColor: '#2d3436', color: '#fff', minHeight: '400px' }}>
        <h2 style={{ fontSize: '2.5rem', color: '#00cec9', fontFamily: "'Bangers', cursive", borderBottom: '3px solid #00cec9', paddingBottom: '10px' }}>
          ⚙️ ALGORITHM IN ACTION
        </h2>
        <p style={{ fontSize: '1.2rem', color: '#dfe6e9', fontStyle: 'italic' }}>
          Waiting for AVL Traversal Data... Type a word to see the engine fire up!
        </p>
      </div>
    );
  }

  return (
    <div className="comic-panel" style={{ padding: '30px', backgroundColor: '#2d3436', color: '#fff', minHeight: '400px' }}>
      
      {/* Header & Big-O Metric */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderBottom: '3px solid #00cec9', paddingBottom: '10px', marginBottom: '20px' }}>
        <h2 style={{ fontSize: '2.5rem', color: '#00cec9', fontFamily: "'Bangers', cursive", margin: 0 }}>
          ⚙️ AVL TRAVERSAL
        </h2>
        <div style={{ backgroundColor: '#e84393', padding: '5px 15px', borderRadius: '20px', fontFamily: "'Bangers', cursive", fontSize: '1.2rem', border: '2px solid #fff' }}>
          O(log n)
        </div>
      </div>

      <div style={{ fontSize: '1.2rem', fontFamily: 'monospace' }}>
        {path.slice(0, visibleSteps).map((nodeWord, index) => {
          
          const isLastStep = index === path.length - 1;
          // Mimic C++ string comparison to show WHY it went left or right
          const direction = searchWord < nodeWord ? 'LEFT' : 'RIGHT';
          
          return (
            <div key={index} style={{ marginBottom: '15px' }}>
              
              {/* Draw the downward arrow for everything except the first node */}
              {index > 0 && (
                <div style={{ color: '#00cec9', marginLeft: '20px', marginBottom: '15px', fontSize: '1.5rem' }}>
                  ↓
                </div>
              )}

              {/* The Action Node */}
              <div style={{ 
                backgroundColor: isLastStep && isFound ? '#00b894' : (isLastStep && !isFound ? '#d63031' : '#000'),
                border: `2px solid ${isLastStep ? '#fff' : '#00cec9'}`,
                padding: '15px',
                borderRadius: '8px',
                boxShadow: '4px 4px 0px rgba(0,206,201,0.3)'
              }}>
                <div style={{ fontWeight: 'bold', color: '#fdcb6e', marginBottom: '5px' }}>
                  Step {index + 1}: Checking "{nodeWord}"
                </div>
                
                {isLastStep ? (
                  isFound ? (
                    <div style={{ color: '#fff', fontWeight: 'bold' }}>🎯 TARGET FOUND!</div>
                  ) : (
                    <div style={{ color: '#fff', fontWeight: 'bold' }}>❌ DEAD END. Triggering Typo Algorithms...</div>
                  )
                ) : (
                  <div style={{ color: '#dfe6e9' }}>
                    "{searchWord}" {searchWord < nodeWord ? '<' : '>'} "{nodeWord}"<br/>
                    <span style={{ color: '#0984e3', fontWeight: 'bold' }}>→ Traversing {direction}...</span>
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
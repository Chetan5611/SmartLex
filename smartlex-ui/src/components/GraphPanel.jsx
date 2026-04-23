import { useState, useEffect } from 'react';

export default function GraphPanel({ searchWord, refreshTrigger }) {
  const [graphData, setGraphData] = useState(null);
  const [depth, setDepth] = useState(2);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!searchWord) return;

    const fetchGraph = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(`http://localhost:18080/explore?q=${searchWord}&depth=${depth}`);
        const data = await response.json();
        setGraphData(data);
      } catch (error) {
        console.error("Failed to fetch graph", error);
      }
      setIsLoading(false);
    };

    fetchGraph();
  }, [searchWord, depth, refreshTrigger]);

  const depthColors = ['#00b894', '#0984e3', '#6c5ce7'];
  const depthLabels = ['1st Degree', '2nd Degree', '3rd Degree'];

  return (
    <div className="comic-panel" style={{
      padding: '25px',
      marginTop: '20px',
      backgroundColor: '#1a1a2e',
      color: '#fff'
    }}>
      {/* HEADER */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: '3px solid #e94560',
        paddingBottom: '10px',
        marginBottom: '20px'
      }}>
        <h2 style={{
          fontSize: '1.8rem',
          margin: 0,
          fontFamily: "'Bangers', cursive",
          color: '#e94560',
          letterSpacing: '2px'
        }}>
          🌐 WORD EXPLORER
        </h2>
        <span style={{
          backgroundColor: '#e94560',
          color: '#fff',
          padding: '4px 14px',
          borderRadius: '20px',
          fontSize: '0.85rem',
          fontFamily: "'Bangers', cursive",
          border: '2px solid #fff',
          letterSpacing: '1px'
        }}>
          Graph + BFS — O(V+E)
        </span>
      </div>

      {/* DEPTH SELECTOR */}
      <div style={{
        display: 'flex',
        gap: '8px',
        marginBottom: '18px',
        alignItems: 'center'
      }}>
        <span style={{ fontSize: '0.95rem', color: '#b2bec3', marginRight: '8px' }}>
          Explore depth:
        </span>
        {[1, 2, 3].map(d => (
          <button
            key={d}
            className="comic-button"
            onClick={() => setDepth(d)}
            style={{
              backgroundColor: depth === d ? '#e94560' : '#16213e',
              color: '#fff',
              fontSize: '0.9rem',
              padding: '6px 14px',
              border: `2px solid ${depth === d ? '#fff' : '#e94560'}`,
              boxShadow: depth === d ? '3px 3px 0px #000' : '1px 1px 0px #000',
              transform: depth === d ? 'scale(1.05)' : 'scale(1)',
              transition: 'all 0.15s'
            }}
          >
            {d} hop{d > 1 ? 's' : ''}
          </button>
        ))}
      </div>

      {/* CONTENT */}
      {!searchWord ? (
        <p style={{ color: '#b2bec3', fontStyle: 'italic', textAlign: 'center', padding: '20px 0' }}>
          Search a word to explore its synonym & antonym connections!
        </p>
      ) : isLoading ? (
        <p style={{ color: '#e94560', textAlign: 'center', fontFamily: "'Bangers', cursive", fontSize: '1.3rem' }}>
          Running BFS traversal...
        </p>
      ) : graphData && graphData.levels ? (
        <div>
          {/* GRAPH STATS */}
          <div style={{
            display: 'flex',
            gap: '10px',
            marginBottom: '18px',
            flexWrap: 'wrap'
          }}>
            <div style={{
              backgroundColor: '#16213e',
              padding: '8px 14px',
              borderRadius: '8px',
              border: '1px solid #e94560',
              fontSize: '0.85rem'
            }}>
              📊 Graph: <strong>{graphData.graphStats.vertices}</strong> vertices, <strong>{graphData.graphStats.edges}</strong> edges
            </div>
            <div style={{
              backgroundColor: '#16213e',
              padding: '8px 14px',
              borderRadius: '8px',
              border: '1px solid #00b894',
              fontSize: '0.85rem'
            }}>
              🔗 Direct connections: <strong>{graphData.directConnections}</strong>
            </div>
            <div style={{
              backgroundColor: '#16213e',
              padding: '8px 14px',
              borderRadius: '8px',
              border: '1px solid #0984e3',
              fontSize: '0.85rem'
            }}>
              🌐 Total found: <strong>{graphData.totalFound}</strong> words
            </div>
          </div>

          {/* SOURCE NODE */}
          <div style={{ textAlign: 'center', marginBottom: '10px' }}>
            <div style={{
              display: 'inline-block',
              backgroundColor: '#e94560',
              color: '#fff',
              padding: '12px 24px',
              borderRadius: '50px',
              fontSize: '1.3rem',
              fontFamily: "'Bangers', cursive",
              border: '3px solid #fff',
              boxShadow: '0 0 15px rgba(233,69,96,0.5)',
              letterSpacing: '2px',
              textTransform: 'uppercase'
            }}>
              {graphData.source}
            </div>
          </div>

          {/* BFS LEVELS */}
          {graphData.levels.map((level, levelIdx) => (
            <div key={levelIdx} style={{ marginBottom: '10px' }}>
              {/* Down arrows */}
              {level.words.length > 0 && (
                <div style={{ textAlign: 'center', padding: '6px 0' }}>
                  <span style={{
                    color: depthColors[levelIdx] || '#fff',
                    fontSize: '1.5rem'
                  }}>
                    {'↓'.repeat(Math.min(level.words.length, 5))}
                  </span>
                </div>
              )}

              {/* Level label */}
              {level.words.length > 0 && (
                <div style={{
                  fontSize: '0.8rem',
                  color: depthColors[levelIdx] || '#fff',
                  fontFamily: "'Bangers', cursive",
                  letterSpacing: '1px',
                  marginBottom: '8px',
                  textAlign: 'center'
                }}>
                  — {depthLabels[levelIdx] || `Depth ${level.depth}`} ({level.words.length} words) —
                </div>
              )}

              {/* Word nodes */}
              <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '8px',
                justifyContent: 'center'
              }}>
                {level.words.map((item, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: '8px 14px',
                      backgroundColor: item.relation === 'antonym' ? '#2d1b1b' : '#1b2d1b',
                      border: `2px solid ${item.relation === 'antonym' ? '#d63031' : depthColors[levelIdx] || '#00b894'}`,
                      borderRadius: '20px',
                      fontSize: '0.95rem',
                      fontFamily: "'Comic Neue', cursive",
                      fontWeight: 'bold',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      transition: 'transform 0.15s',
                      cursor: 'default'
                    }}
                  >
                    <span style={{
                      fontSize: '0.7rem',
                      color: item.relation === 'antonym' ? '#fab1a0' : '#55efc4'
                    }}>
                      {item.relation === 'antonym' ? '✗' : '✓'}
                    </span>
                    <span style={{ color: '#fff' }}>{item.word}</span>
                    <span style={{
                      fontSize: '0.6rem',
                      color: item.relation === 'antonym' ? '#fab1a0' : '#55efc4',
                      fontStyle: 'italic'
                    }}>
                      {item.relation}
                    </span>
                  </div>
                ))}
                {level.words.length === 0 && (
                  <span style={{ color: '#636e72', fontStyle: 'italic', fontSize: '0.9rem' }}>
                    No connections at this depth
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p style={{ color: '#b2bec3', fontStyle: 'italic', textAlign: 'center', padding: '20px 0' }}>
          Word not found in the graph.
        </p>
      )}
    </div>
  );
}

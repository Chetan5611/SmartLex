import { useState, useEffect } from 'react';

export default function CachePanel({ refreshTrigger, lastCacheHit }) {
  const [cacheData, setCacheData] = useState(null);

  useEffect(() => {
    const fetchCache = async () => {
      try {
        const response = await fetch('http://localhost:18080/cache');
        const data = await response.json();
        setCacheData(data);
      } catch (error) {
        console.error("Failed to fetch cache", error);
      }
    };

    fetchCache();
  }, [refreshTrigger]);

  const hitRate = cacheData && (cacheData.hits + cacheData.misses) > 0
    ? Math.round((cacheData.hits / (cacheData.hits + cacheData.misses)) * 100)
    : 0;

  return (
    <div className="comic-panel" style={{
      padding: '25px',
      marginTop: '20px',
      backgroundColor: '#0d1b2a',
      color: '#fff'
    }}>
      {/* HEADER */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: '3px solid #00cec9',
        paddingBottom: '10px',
        marginBottom: '20px'
      }}>
        <h2 style={{
          fontSize: '1.8rem',
          margin: 0,
          fontFamily: "'Bangers', cursive",
          color: '#00cec9',
          letterSpacing: '2px'
        }}>
          ⚡ LRU CACHE
        </h2>
        <span style={{
          backgroundColor: '#6c5ce7',
          color: '#fff',
          padding: '4px 14px',
          borderRadius: '20px',
          fontSize: '0.85rem',
          fontFamily: "'Bangers', cursive",
          border: '2px solid #fff',
          letterSpacing: '1px'
        }}>
          DLL + HashMap — O(1)
        </span>
      </div>

      {/* CACHE HIT/MISS INDICATOR */}
      {lastCacheHit !== null && (
        <div style={{
          textAlign: 'center',
          padding: '10px',
          marginBottom: '15px',
          backgroundColor: lastCacheHit ? '#00b894' : '#d63031',
          border: '3px solid #000',
          boxShadow: '4px 4px 0px #000',
          fontFamily: "'Bangers', cursive",
          fontSize: '1.3rem',
          letterSpacing: '2px',
          transition: 'background-color 0.3s'
        }}>
          {lastCacheHit ? '⚡ CACHE HIT! — O(1) instant lookup' : '❌ CACHE MISS — O(log n) AVL search'}
        </div>
      )}

      {/* STATS ROW */}
      {cacheData && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr 1fr',
          gap: '10px',
          marginBottom: '18px'
        }}>
          <div style={{
            textAlign: 'center',
            backgroundColor: '#1b2838',
            padding: '10px',
            border: '2px solid #00cec9',
            borderRadius: '8px'
          }}>
            <div style={{ fontSize: '1.8rem', fontFamily: "'Bangers', cursive", color: '#00b894' }}>
              {cacheData.hits}
            </div>
            <div style={{ fontSize: '0.8rem', color: '#b2bec3' }}>HITS</div>
          </div>
          <div style={{
            textAlign: 'center',
            backgroundColor: '#1b2838',
            padding: '10px',
            border: '2px solid #d63031',
            borderRadius: '8px'
          }}>
            <div style={{ fontSize: '1.8rem', fontFamily: "'Bangers', cursive", color: '#d63031' }}>
              {cacheData.misses}
            </div>
            <div style={{ fontSize: '0.8rem', color: '#b2bec3' }}>MISSES</div>
          </div>
          <div style={{
            textAlign: 'center',
            backgroundColor: '#1b2838',
            padding: '10px',
            border: '2px solid #fdcb6e',
            borderRadius: '8px'
          }}>
            <div style={{ fontSize: '1.8rem', fontFamily: "'Bangers', cursive", color: '#fdcb6e' }}>
              {hitRate}%
            </div>
            <div style={{ fontSize: '0.8rem', color: '#b2bec3' }}>HIT RATE</div>
          </div>
        </div>
      )}

      {/* CACHE ENTRIES — DLL visualization */}
      {cacheData && cacheData.entries.length > 0 ? (
        <div>
          <div style={{
            fontSize: '0.9rem',
            color: '#b2bec3',
            marginBottom: '10px',
            fontFamily: "'Bangers', cursive",
            letterSpacing: '1px'
          }}>
            DOUBLY LINKED LIST ({cacheData.size}/{cacheData.capacity} slots):
          </div>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0',
            overflowX: 'auto',
            padding: '10px 0'
          }}>
            {/* HEAD sentinel */}
            <div style={{
              padding: '6px 10px',
              backgroundColor: '#636e72',
              color: '#dfe6e9',
              fontSize: '0.7rem',
              fontFamily: 'monospace',
              borderRadius: '4px',
              border: '1px solid #b2bec3',
              flexShrink: 0
            }}>
              HEAD
            </div>

            {cacheData.entries.map((entry, index) => (
              <div key={index} style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
                {/* Arrow */}
                <div style={{ color: '#00cec9', fontSize: '1.2rem', padding: '0 4px' }}>⇄</div>

                {/* Node */}
                <div style={{
                  padding: '10px 16px',
                  backgroundColor: index === 0 ? '#00b894' : (index === cacheData.entries.length - 1 ? '#d63031' : '#2d3436'),
                  border: `2px solid ${index === 0 ? '#00b894' : (index === cacheData.entries.length - 1 ? '#d63031' : '#00cec9')}`,
                  borderRadius: '8px',
                  textAlign: 'center',
                  boxShadow: index === 0 ? '0 0 10px rgba(0,184,148,0.4)' : '2px 2px 0px rgba(0,0,0,0.3)',
                  position: 'relative'
                }}>
                  <div style={{
                    fontFamily: "'Comic Neue', cursive",
                    fontWeight: 'bold',
                    fontSize: '1rem',
                    color: '#fff',
                    textTransform: 'uppercase'
                  }}>
                    {entry.word}
                  </div>
                  <div style={{
                    fontSize: '0.7rem',
                    color: '#dfe6e9',
                    marginTop: '2px'
                  }}>
                    freq: {entry.frequency}
                  </div>
                  {/* MRU / LRU labels */}
                  {index === 0 && (
                    <div style={{
                      position: 'absolute',
                      top: '-10px',
                      left: '50%',
                      transform: 'translateX(-50%)',
                      backgroundColor: '#00b894',
                      color: '#fff',
                      fontSize: '0.6rem',
                      padding: '1px 6px',
                      borderRadius: '4px',
                      fontFamily: "'Bangers', cursive",
                      letterSpacing: '1px',
                      border: '1px solid #fff'
                    }}>
                      MRU
                    </div>
                  )}
                  {index === cacheData.entries.length - 1 && cacheData.entries.length > 1 && (
                    <div style={{
                      position: 'absolute',
                      top: '-10px',
                      left: '50%',
                      transform: 'translateX(-50%)',
                      backgroundColor: '#d63031',
                      color: '#fff',
                      fontSize: '0.6rem',
                      padding: '1px 6px',
                      borderRadius: '4px',
                      fontFamily: "'Bangers', cursive",
                      letterSpacing: '1px',
                      border: '1px solid #fff'
                    }}>
                      LRU
                    </div>
                  )}
                </div>
              </div>
            ))}

            {/* Arrow to TAIL */}
            <div style={{ color: '#00cec9', fontSize: '1.2rem', padding: '0 4px' }}>⇄</div>

            {/* TAIL sentinel */}
            <div style={{
              padding: '6px 10px',
              backgroundColor: '#636e72',
              color: '#dfe6e9',
              fontSize: '0.7rem',
              fontFamily: 'monospace',
              borderRadius: '4px',
              border: '1px solid #b2bec3',
              flexShrink: 0
            }}>
              TAIL
            </div>
          </div>

          {/* Eviction warning */}
          {cacheData.size >= cacheData.capacity && (
            <div style={{
              marginTop: '10px',
              padding: '8px 12px',
              backgroundColor: 'rgba(214, 48, 49, 0.2)',
              border: '2px solid #d63031',
              borderRadius: '6px',
              fontSize: '0.85rem',
              color: '#fab1a0'
            }}>
              ⚠️ Cache full! Next new search will evict "<strong>{cacheData.lru}</strong>" (LRU)
            </div>
          )}
        </div>
      ) : (
        <p style={{
          fontSize: '1.1rem',
          color: '#b2bec3',
          fontStyle: 'italic',
          textAlign: 'center',
          padding: '20px 0'
        }}>
          Cache empty. Search words to populate the cache!
        </p>
      )}
    </div>
  );
}

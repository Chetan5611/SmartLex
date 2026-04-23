import { useState, useEffect } from 'react';

export default function HistoryPanel({ onSelectWord, onBack, onForward, canGoBack, canGoForward, refreshTrigger }) {
  const [recentSearches, setRecentSearches] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Fetch history from the C++ backend whenever refreshTrigger changes
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await fetch('http://localhost:18080/history');
        const data = await response.json();
        setRecentSearches(data.recent || []);
      } catch (error) {
        console.error("Failed to fetch history", error);
      }
    };

    fetchHistory();
  }, [refreshTrigger]);

  return (
    <div className="comic-panel" style={{ 
      padding: '25px', 
      marginTop: '20px',
      backgroundColor: '#fff8e1'
    }}>
      {/* HEADER */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '20px',
        borderBottom: '3px solid #000',
        paddingBottom: '10px'
      }}>
        <h2 style={{ 
          fontSize: '1.8rem', 
          margin: 0,
          color: '#000'
        }}>
          📜 SEARCH HISTORY
        </h2>

        {/* BACK / FORWARD BUTTONS */}
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            className="comic-button"
            onClick={onBack}
            disabled={!canGoBack}
            style={{
              backgroundColor: canGoBack ? 'var(--secondary-color)' : '#ccc',
              color: canGoBack ? '#fff' : '#999',
              fontSize: '1.2rem',
              padding: '8px 16px',
              cursor: canGoBack ? 'pointer' : 'not-allowed',
              opacity: canGoBack ? 1 : 0.5
            }}
          >
            ◀ BACK
          </button>
          <button
            className="comic-button"
            onClick={onForward}
            disabled={!canGoForward}
            style={{
              backgroundColor: canGoForward ? 'var(--secondary-color)' : '#ccc',
              color: canGoForward ? '#fff' : '#999',
              fontSize: '1.2rem',
              padding: '8px 16px',
              cursor: canGoForward ? 'pointer' : 'not-allowed',
              opacity: canGoForward ? 1 : 0.5
            }}
          >
            NEXT ▶
          </button>
        </div>
      </div>

      {/* DS INFO BADGES */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '15px', flexWrap: 'wrap' }}>
        <span style={{
          backgroundColor: '#e84393',
          color: '#fff',
          padding: '4px 12px',
          borderRadius: '20px',
          fontSize: '0.85rem',
          fontFamily: "'Bangers', cursive",
          border: '2px solid #000',
          letterSpacing: '1px'
        }}>
          ◀▶ Stack — O(1) Push/Pop
        </span>
        <span style={{
          backgroundColor: '#00b894',
          color: '#fff',
          padding: '4px 12px',
          borderRadius: '20px',
          fontSize: '0.85rem',
          fontFamily: "'Bangers', cursive",
          border: '2px solid #000',
          letterSpacing: '1px'
        }}>
          📜 Circular Queue — O(1) Enqueue
        </span>
      </div>

      {/* RECENT SEARCHES LIST */}
      {recentSearches.length === 0 ? (
        <p style={{ 
          fontSize: '1.1rem', 
          color: '#999', 
          fontStyle: 'italic',
          textAlign: 'center',
          padding: '20px 0'
        }}>
          No searches yet. Start typing to build your history!
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {recentSearches.map((word, index) => (
            <div
              key={index}
              onClick={() => onSelectWord(word)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '10px 15px',
                backgroundColor: index === 0 ? 'var(--primary-color)' : '#fff',
                border: '3px solid #000',
                boxShadow: index === 0 ? '4px 4px 0px #000' : '2px 2px 0px #000',
                cursor: 'pointer',
                transition: 'transform 0.1s, box-shadow 0.1s',
                fontFamily: "'Comic Neue', cursive",
                fontWeight: 'bold',
                fontSize: '1.1rem'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translate(-2px, -2px)';
                e.currentTarget.style.boxShadow = '6px 6px 0px #000';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translate(0, 0)';
                e.currentTarget.style.boxShadow = index === 0 ? '4px 4px 0px #000' : '2px 2px 0px #000';
              }}
            >
              {/* Number badge */}
              <span style={{
                backgroundColor: index === 0 ? 'var(--accent-color)' : 'var(--secondary-color)',
                color: '#fff',
                width: '28px',
                height: '28px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.9rem',
                fontFamily: "'Bangers', cursive",
                border: '2px solid #000',
                flexShrink: 0
              }}>
                {index + 1}
              </span>
              
              <span>{word}</span>
              
              {index === 0 && (
                <span style={{
                  marginLeft: 'auto',
                  fontSize: '0.8rem',
                  color: 'var(--accent-color)',
                  fontFamily: "'Bangers', cursive",
                  letterSpacing: '1px'
                }}>
                  LATEST
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      {/* QUEUE INFO */}
      {recentSearches.length > 0 && (
        <div style={{
          marginTop: '12px',
          textAlign: 'right',
          fontSize: '0.9rem',
          color: '#666',
          fontStyle: 'italic'
        }}>
          Showing {recentSearches.length}/10 recent searches (Circular Queue)
        </div>
      )}
    </div>
  );
}

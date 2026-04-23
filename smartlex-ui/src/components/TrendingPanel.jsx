import { useState, useEffect } from 'react';

export default function TrendingPanel({ refreshTrigger }) {
  const [trending, setTrending] = useState([]);
  const [totalSearched, setTotalSearched] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  // Fetch trending data whenever refreshTrigger changes
  useEffect(() => {
    const fetchTrending = async () => {
      try {
        const response = await fetch('http://localhost:18080/trending');
        const data = await response.json();
        setTrending(data.trending || []);
        setTotalSearched(data.totalSearched || 0);
        setIsAnimating(true);
        setTimeout(() => setIsAnimating(false), 600);
      } catch (error) {
        console.error("Failed to fetch trending", error);
      }
    };

    fetchTrending();
  }, [refreshTrigger]);

  // Medal/rank colors
  const rankColors = ['#FFD700', '#C0C0C0', '#CD7F32', '#38b6ff', '#a29bfe'];
  const rankLabels = ['🥇', '🥈', '🥉', '4', '5'];

  // Calculate max frequency for bar width
  const maxFreq = trending.length > 0 ? trending[0].frequency : 1;

  return (
    <div className="comic-panel" style={{
      padding: '25px',
      marginTop: '20px',
      backgroundColor: '#2d3436',
      color: '#fff'
    }}>
      {/* HEADER */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: '3px solid #fdcb6e',
        paddingBottom: '10px',
        marginBottom: '20px'
      }}>
        <h2 style={{
          fontSize: '2rem',
          margin: 0,
          fontFamily: "'Bangers', cursive",
          color: '#fdcb6e',
          letterSpacing: '2px'
        }}>
          🔥 TRENDING WORDS
        </h2>
        <span style={{
          backgroundColor: '#e84393',
          color: '#fff',
          padding: '4px 14px',
          borderRadius: '20px',
          fontSize: '0.9rem',
          fontFamily: "'Bangers', cursive",
          border: '2px solid #fff',
          letterSpacing: '1px'
        }}>
          Max-Heap — O(n + k log n)
        </span>
      </div>

      {/* LEADERBOARD */}
      {trending.length === 0 ? (
        <p style={{
          fontSize: '1.1rem',
          color: '#b2bec3',
          fontStyle: 'italic',
          textAlign: 'center',
          padding: '30px 0'
        }}>
          No searches yet. Start searching words to see trending data!
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {trending.map((item, index) => {
            const barWidth = Math.max((item.frequency / maxFreq) * 100, 15);

            return (
              <div
                key={index}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  transition: 'transform 0.3s ease',
                  transform: isAnimating ? 'translateX(-10px)' : 'translateX(0)',
                  opacity: isAnimating ? 0.7 : 1
                }}
              >
                {/* Rank badge */}
                <div style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '50%',
                  backgroundColor: rankColors[index] || '#636e72',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: index < 3 ? '1.5rem' : '1.1rem',
                  fontFamily: "'Bangers', cursive",
                  border: '3px solid #fff',
                  boxShadow: index === 0 ? '0 0 12px rgba(255,215,0,0.6)' : '2px 2px 0px rgba(0,0,0,0.3)',
                  flexShrink: 0,
                  color: index >= 3 ? '#fff' : '#000'
                }}>
                  {rankLabels[index]}
                </div>

                {/* Bar + word */}
                <div style={{ flex: 1 }}>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: '4px'
                  }}>
                    <span style={{
                      fontFamily: "'Comic Neue', cursive",
                      fontWeight: 'bold',
                      fontSize: '1.15rem',
                      color: '#fff',
                      textTransform: 'uppercase',
                      letterSpacing: '1px'
                    }}>
                      {item.word}
                    </span>
                    <span style={{
                      fontFamily: "'Bangers', cursive",
                      fontSize: '1rem',
                      color: '#fdcb6e'
                    }}>
                      {item.frequency}x
                    </span>
                  </div>

                  {/* Frequency bar */}
                  <div style={{
                    width: '100%',
                    height: '14px',
                    backgroundColor: '#636e72',
                    borderRadius: '7px',
                    overflow: 'hidden',
                    border: '2px solid #000'
                  }}>
                    <div style={{
                      width: `${barWidth}%`,
                      height: '100%',
                      backgroundColor: rankColors[index] || '#636e72',
                      borderRadius: '5px',
                      transition: 'width 0.5s ease-out',
                      boxShadow: index === 0 ? '0 0 8px rgba(255,215,0,0.4)' : 'none'
                    }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* STATS FOOTER */}
      {trending.length > 0 && (
        <div style={{
          marginTop: '18px',
          paddingTop: '12px',
          borderTop: '2px solid #636e72',
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: '0.85rem',
          color: '#b2bec3'
        }}>
          <span>Showing top {trending.length} of {totalSearched} searched words</span>
          <span style={{ fontStyle: 'italic' }}>Built via extractMax() × {trending.length}</span>
        </div>
      )}
    </div>
  );
}

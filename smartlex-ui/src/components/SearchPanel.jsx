import { useState, useEffect } from 'react';

export default function SearchPanel({ onSearch }) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // This Effect runs every time the 'query' changes
  useEffect(() => {
    if (query.trim().length === 0) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    const fetchSuggestions = async () => {
      try {
        const response = await fetch(`http://localhost:18080/suggest?q=${query}`);
        const data = await response.json();
        setSuggestions(data);
        setShowSuggestions(true);
      } catch (error) {
        console.error("Error fetching suggestions. Is the C++ server running?", error);
      }
    };

    // Debounce: Wait 200ms before hitting the C++ backend
    const timer = setTimeout(() => {
      fetchSuggestions();
    }, 200);

    return () => clearTimeout(timer);
  }, [query]);

  // When a user clicks a suggestion from the dropdown
  const handleSelect = (word) => {
    setQuery(word);
    setShowSuggestions(false);
    onSearch(word); // Pass the word up to App.jsx to do the full search
  };

  // When a user presses "Enter"
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && query.trim() !== '') {
      setShowSuggestions(false);
      onSearch(query);
    }
  };

  return (
    <div className="comic-panel" style={{ padding: '30px', marginBottom: '30px', position: 'relative' }}>
      <h2 style={{ fontSize: '2rem', marginBottom: '15px' }}>Search a Word:</h2>
      
      <div style={{ display: 'flex', gap: '10px' }}>
        <input 
          type="text" 
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type something like 'app'..."
          style={{
            flex: 1,
            padding: '15px',
            fontSize: '1.5rem',
            fontFamily: "'Comic Neue', cursive",
            border: '4px solid #000',
            borderRadius: '0',
            outline: 'none',
            boxShadow: '4px 4px 0px #000' // Thick drop shadow for input
          }}
        />
        <button 
          className="comic-button"
          onClick={() => { setShowSuggestions(false); onSearch(query); }}
        >
          SEARCH!
        </button>
      </div>

      {/* THE ACTION BUBBLE: Suggestion Dropdown */}
      {showSuggestions && suggestions.length > 0 && (
        <div style={{
          position: 'absolute',
          top: '140px', 
          left: '30px',
          right: '150px', // Leave space so it doesn't cover the button
          backgroundColor: '#fff',
          border: '4px solid #000',
          boxShadow: '6px 6px 0px #000',
          zIndex: 10,
        }}>
          {suggestions.map((word, index) => (
            <div 
              key={index}
              onClick={() => handleSelect(word)}
              style={{
                padding: '10px 15px',
                fontSize: '1.2rem',
                borderBottom: index === suggestions.length - 1 ? 'none' : '2px solid #000',
                cursor: 'pointer',
                backgroundColor: '#fff',
                transition: 'background-color 0.2s, transform 0.1s'
              }}
              // React inline hover effect
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = 'var(--secondary-color)';
                e.target.style.color = '#fff';
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = '#fff';
                e.target.style.color = '#000';
              }}
            >
              <span style={{ fontWeight: 'bold', marginRight: '10px' }}>{index + 1}.</span> {word}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
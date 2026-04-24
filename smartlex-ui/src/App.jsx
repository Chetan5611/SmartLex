import { useState } from 'react';
import './index.css';
import SearchPanel from './components/SearchPanel';
import WordCard from './components/WordCard';
import TypoAlert from './components/TypoAlert';
import VisualizerPanel from './components/VisualizerPanel';
import AddWordPanel from './components/AddWordPanel';

function App() {
  const [searchState, setSearchState] = useState('idle'); // 'idle', 'loading', 'found', 'not-found'
  const [wordData, setWordData] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [currentQuery, setCurrentQuery] = useState('');
  
  // NEW: State to toggle between search and add word
  const [mode, setMode] = useState('search'); // 'search' or 'add'

  // NEW: State to hold the AVL tree traversal path!
  const [traversalPath, setTraversalPath] = useState([]);

  // Fetch from the C++ /search endpoint
  const handleSearch = async (query) => {
    if (!query) return;
    setSearchState('loading');
    setTraversalPath([]); // Reset the path for the new search
    setCurrentQuery(query);
    
    try {
      const response = await fetch(`http://localhost:18080/search?q=${query}`);
      const data = await response.json();

      // Catch the traversal path sent by our C++ backend!
      if (data.traversal_path) {
        setTraversalPath(data.traversal_path);
      }

      if (data.found) {
        setWordData(data);
        setSearchState('found');
      } else {
        setSuggestions(data.suggestions || []);
        setSearchState('not-found');
      }
    } catch (error) {
      console.error("Failed to fetch from backend", error);
      setSearchState('idle');
    }
  };

  const handleSuggestionClick = async (word) => {
    try {
      await fetch(`http://localhost:18080/confirm?q=${word}`);
    } catch (err) {
      console.error("Failed to confirm word frequency", err);
    }
    handleSearch(word);
  };

  return (
    /* Widened max-width from 800px to 1200px to fit both columns */
    <div style={{ maxWidth: '1200px', width: '100%', margin: '0 auto' }}>
      
      {/* HEADER PANEL */}
      <header className="comic-panel" style={{ backgroundColor: 'var(--primary-color)', textAlign: 'center', marginBottom: '30px', padding: '20px' }}>
        <h1 style={{ fontSize: '4rem', color: '#fff', textShadow: '4px 4px 0px #000', WebkitTextStroke: '2px black' }}>
          SMARTLEX
        </h1>
        <p style={{ fontSize: '1.2rem', margin: '10px 0 0 0', fontWeight: 'bold' }}>
          The Super-Powered Dictionary Algorithm!
        </p>
      </header>

      {/* THE SPLIT SCREEN GRID */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px', alignItems: 'start' }}>
        
        {/* LEFT COLUMN: User Space */}
        <div>
          <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
            <button 
              className="comic-button" 
              style={{ backgroundColor: mode === 'search' ? 'var(--secondary-color)' : '#fff', color: mode === 'search' ? '#fff' : '#000', flex: 1, padding: '10px' }}
              onClick={() => { setMode('search'); setSearchState('idle'); setCurrentQuery(''); setTraversalPath([]); }}
            >
              SEARCH WORD
            </button>
            <button 
              className="comic-button" 
              style={{ backgroundColor: mode === 'add' ? 'var(--secondary-color)' : '#fff', color: mode === 'add' ? '#fff' : '#000', flex: 1, padding: '10px' }}
              onClick={() => { setMode('add'); setSearchState('idle'); setCurrentQuery(''); setTraversalPath([]); }}
            >
              ADD NEW WORD
            </button>
          </div>

          {mode === 'search' ? (
            <>
              <SearchPanel onSearch={handleSearch} />

              {searchState === 'loading' && (
                <div style={{ textAlign: 'center', fontSize: '2rem', fontFamily: "'Bangers', cursive" }}>
                  Searching the AVL Tree...
                </div>
              )}

              {searchState === 'found' && wordData && (
                <WordCard data={wordData} />
              )}

              {searchState === 'not-found' && (
                <TypoAlert suggestions={suggestions} onSelect={handleSuggestionClick} />
              )}
            </>
          ) : (
            <AddWordPanel onAddSuccess={(word) => { setMode('search'); handleSearch(word); }} />
          )}
        </div>

        {/* RIGHT COLUMN: The Engine Room (Placeholder for Chunk 3) */}
        {/* RIGHT COLUMN: The Engine Room */}
        <div>
          <VisualizerPanel 
            path={traversalPath} 
            searchWord={currentQuery} 
            isFound={searchState === 'found'} 
          />
        </div>

      </div>
    </div>
  );
}

export default App;
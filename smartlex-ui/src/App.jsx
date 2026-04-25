import { useState } from 'react';
import './index.css';
import SearchPanel from './components/SearchPanel';
import WordCard from './components/WordCard';
import TypoAlert from './components/TypoAlert';
import VisualizerPanel from './components/VisualizerPanel';
import HistoryPanel from './components/HistoryPanel';
import TrendingPanel from './components/TrendingPanel';
import CachePanel from './components/CachePanel';
import GraphPanel from './components/GraphPanel';
import AddWordPanel from './components/AddWordPanel';

function App() {
  const [searchState, setSearchState] = useState('idle'); // 'idle', 'loading', 'found', 'not-found'
  const [wordData, setWordData] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [currentQuery, setCurrentQuery] = useState('');
  
  // NEW: State to hold the AVL tree traversal path!
  const [traversalPath, setTraversalPath] = useState([]);

  // History state
  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoForward, setCanGoForward] = useState(false);
  const [historyRefresh, setHistoryRefresh] = useState(0); // Trigger to refresh history panel

  // Cache state
  const [lastCacheHit, setLastCacheHit] = useState(null);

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

      // Update navigation state from backend
      setCanGoBack(data.canGoBack || false);
      setCanGoForward(data.canGoForward || false);

      if (data.found) {
        setWordData(data);
        setSearchState('found');
      } else {
        setSuggestions(data.suggestions || []);
        setSearchState('not-found');
      }

      // Track cache hit/miss
      if (data.cacheHit !== undefined) {
        setLastCacheHit(data.cacheHit);
      }

      // Trigger history panel refresh
      setHistoryRefresh(prev => prev + 1);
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

  // BACK button: pops from backStack via C++ backend, then re-searches that word
  const handleBack = async () => {
    try {
      const response = await fetch('http://localhost:18080/back');
      const data = await response.json();
      if (data.success) {
        setCanGoBack(data.canGoBack || false);
        setCanGoForward(data.canGoForward || false);
        // Now search that word (but the backend already moved the stacks)
        // We call search to get the word data and update UI
        setCurrentQuery(data.word);
        setSearchState('loading');
        setTraversalPath([]);

        const searchRes = await fetch(`http://localhost:18080/search?q=${data.word}`);
        const searchData = await searchRes.json();

        if (searchData.traversal_path) {
          setTraversalPath(searchData.traversal_path);
        }
        setCanGoBack(searchData.canGoBack || false);
        setCanGoForward(searchData.canGoForward || false);

        if (searchData.found) {
          setWordData(searchData);
          setSearchState('found');
        } else {
          setSuggestions(searchData.suggestions || []);
          setSearchState('not-found');
        }
        setHistoryRefresh(prev => prev + 1);
      }
    } catch (err) {
      console.error("Failed to go back", err);
    }
  };

  // FORWARD button: pops from forwardStack via C++ backend
  const handleForward = async () => {
    try {
      const response = await fetch('http://localhost:18080/forward');
      const data = await response.json();
      if (data.success) {
        setCanGoBack(data.canGoBack || false);
        setCanGoForward(data.canGoForward || false);
        setCurrentQuery(data.word);
        setSearchState('loading');
        setTraversalPath([]);

        const searchRes = await fetch(`http://localhost:18080/search?q=${data.word}`);
        const searchData = await searchRes.json();

        if (searchData.traversal_path) {
          setTraversalPath(searchData.traversal_path);
        }
        setCanGoBack(searchData.canGoBack || false);
        setCanGoForward(searchData.canGoForward || false);

        if (searchData.found) {
          setWordData(searchData);
          setSearchState('found');
        } else {
          setSuggestions(searchData.suggestions || []);
          setSearchState('not-found');
        }
        setHistoryRefresh(prev => prev + 1);
      }
    } catch (err) {
      console.error("Failed to go forward", err);
    }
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

          {/* HISTORY PANEL — Below search results on the left */}
          <HistoryPanel
            onSelectWord={handleSearch}
            onBack={handleBack}
            onForward={handleForward}
            canGoBack={canGoBack}
            canGoForward={canGoForward}
            refreshTrigger={historyRefresh}
          />
          <AddWordPanel onWordAdded={() => setHistoryRefresh(prev => prev + 1)} />
          <GraphPanel searchWord={currentQuery} refreshTrigger={historyRefresh} />
        </div>

        {/* RIGHT COLUMN: The Engine Room */}
        <div>
          <VisualizerPanel 
            path={traversalPath} 
            searchWord={currentQuery} 
            isFound={searchState === 'found'} 
          />
          <TrendingPanel refreshTrigger={historyRefresh} />
          <CachePanel refreshTrigger={historyRefresh} lastCacheHit={lastCacheHit} />
        </div>

      </div>
    </div>
  );
}

export default App;
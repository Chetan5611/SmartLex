import { useState } from 'react';

function AddWordPanel({ onWordAdded }) {
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({
    word: '',
    meaning: '',
    synonyms: '',
    antonyms: '',
    partOfSpeech: 'noun'
  });
  const [status, setStatus] = useState(null); // null, 'loading', 'success', 'error'
  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.word.trim() || !formData.meaning.trim()) {
      setStatus('error');
      setMessage('Word and Meaning are required!');
      return;
    }

    setStatus('loading');
    try {
      const response = await fetch('http://localhost:18080/addword', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          word: formData.word.trim().toLowerCase(),
          meaning: formData.meaning.trim(),
          synonyms: formData.synonyms.trim(),
          antonyms: formData.antonyms.trim(),
          partOfSpeech: formData.partOfSpeech
        })
      });
      const data = await response.json();

      if (data.success) {
        setStatus('success');
        setMessage(`"${data.word}" added to dictionary!`);
        setFormData({ word: '', meaning: '', synonyms: '', antonyms: '', partOfSpeech: 'noun' });
        if (onWordAdded) onWordAdded();
      } else {
        setStatus('error');
        setMessage(data.error || 'Failed to add word');
      }
    } catch (err) {
      setStatus('error');
      setMessage('Could not connect to backend');
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '8px 12px',
    fontSize: '1rem',
    fontFamily: "'Comic Neue', cursive",
    fontWeight: 700,
    border: '3px solid #000',
    borderRadius: '4px',
    boxShadow: '3px 3px 0px #000',
    outline: 'none',
    marginBottom: '10px'
  };

  const labelStyle = {
    display: 'block',
    fontFamily: "'Bangers', cursive",
    fontSize: '1.1rem',
    letterSpacing: '1px',
    marginBottom: '4px'
  };

  return (
    <div className="comic-panel" style={{ padding: '20px', marginTop: '20px' }}>
      <div
        onClick={() => setIsOpen(!isOpen)}
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          cursor: 'pointer',
          userSelect: 'none'
        }}
      >
        <h2 style={{ fontSize: '1.8rem', color: '#38b6ff' }}>
          ✏️ ADD NEW WORD
        </h2>
        <span style={{
          fontSize: '1.5rem',
          fontFamily: "'Bangers', cursive",
          transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
          transition: 'transform 0.3s ease',
          display: 'inline-block'
        }}>
          ▼
        </span>
      </div>

      {isOpen && (
        <form onSubmit={handleSubmit} style={{ marginTop: '15px' }}>
          <div>
            <label style={labelStyle}>Word *</label>
            <input
              type="text"
              name="word"
              value={formData.word}
              onChange={handleChange}
              placeholder="e.g. serendipity"
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Meaning *</label>
            <input
              type="text"
              name="meaning"
              value={formData.meaning}
              onChange={handleChange}
              placeholder="e.g. the occurrence of happy events by chance"
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Synonyms</label>
            <input
              type="text"
              name="synonyms"
              value={formData.synonyms}
              onChange={handleChange}
              placeholder="e.g. luck, fortune, chance"
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Antonyms</label>
            <input
              type="text"
              name="antonyms"
              value={formData.antonyms}
              onChange={handleChange}
              placeholder="e.g. misfortune, bad luck"
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Part of Speech</label>
            <select
              name="partOfSpeech"
              value={formData.partOfSpeech}
              onChange={handleChange}
              style={{ ...inputStyle, cursor: 'pointer' }}
            >
              <option value="noun">Noun</option>
              <option value="verb">Verb</option>
              <option value="adjective">Adjective</option>
              <option value="adverb">Adverb</option>
              <option value="pronoun">Pronoun</option>
              <option value="preposition">Preposition</option>
              <option value="conjunction">Conjunction</option>
              <option value="interjection">Interjection</option>
            </select>
          </div>

          <button
            type="submit"
            className="comic-button"
            disabled={status === 'loading'}
            style={{
              width: '100%',
              marginTop: '10px',
              backgroundColor: '#38b6ff',
              color: '#fff',
              WebkitTextStroke: '1px black',
              fontSize: '1.4rem'
            }}
          >
            {status === 'loading' ? 'Adding...' : '💥 ADD TO DICTIONARY'}
          </button>

          {status === 'success' && (
            <div style={{
              marginTop: '12px',
              padding: '10px',
              backgroundColor: '#c6f6d5',
              border: '3px solid #000',
              borderRadius: '4px',
              fontWeight: 700,
              textAlign: 'center',
              fontSize: '1.1rem'
            }}>
              ✅ {message}
            </div>
          )}

          {status === 'error' && (
            <div style={{
              marginTop: '12px',
              padding: '10px',
              backgroundColor: '#fed7d7',
              border: '3px solid #000',
              borderRadius: '4px',
              fontWeight: 700,
              textAlign: 'center',
              fontSize: '1.1rem'
            }}>
              ❌ {message}
            </div>
          )}
        </form>
      )}
    </div>
  );
}

export default AddWordPanel;

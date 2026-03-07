export default function TypoAlert({ suggestions, onSelect }) {
  return (
    <div className="comic-panel" style={{ 
      padding: '30px', 
      backgroundColor: 'var(--primary-color)', 
      marginTop: '20px'
      /* REMOVED the rotation from the main wrapper! */
    }}>
      
      {/* Moved the comic tilt to the text instead so the box doesn't resize */}
      <h2 style={{ 
        fontSize: '3rem', 
        color: 'var(--accent-color)', 
        WebkitTextStroke: '1px black', 
        textShadow: '3px 3px 0px #000', 
        marginBottom: '15px',
        display: 'inline-block',
        transform: 'rotate(-2deg)' 
      }}>
        ZAP! Word Not Found!
      </h2>
      
      <p style={{ fontSize: '1.5rem', marginBottom: '20px' }}>
        But our algorithms worked their magic. Did you mean one of these?
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '15px' }}>
        {suggestions.length > 0 ? (
          suggestions.map((word, index) => (
            <button 
              key={index}
              className="comic-button"
              style={{ backgroundColor: '#fff', color: '#000', fontSize: '1.2rem' }}
              onClick={() => onSelect(word)}
            >
              {word}
            </button>
          ))
        ) : (
          <p style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>No close matches found. You stumped the dictionary!</p>
        )}
      </div>
    </div>
  );
}
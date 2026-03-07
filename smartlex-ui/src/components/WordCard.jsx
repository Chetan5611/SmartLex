export default function WordCard({ data }) {
  if (!data) return null;

  return (
    <div className="comic-panel" style={{ 
      padding: '30px', 
      backgroundColor: '#fff',
      position: 'relative',
      marginTop: '20px'
    }}>
      {/* Frequency Badge */}
      <div style={{
        position: 'absolute',
        top: '-15px',
        right: '-15px',
        backgroundColor: 'var(--secondary-color)',
        color: '#fff',
        padding: '10px 15px',
        borderRadius: '50px',
        border: '3px solid #000',
        fontFamily: "'Bangers', cursive",
        fontSize: '1.5rem',
        boxShadow: '4px 4px 0px #000',
        transform: 'rotate(5deg)'
      }}>
        Searched {data.frequency} Times!
      </div>

      <h1 style={{ fontSize: '4rem', marginBottom: '0', color: 'var(--accent-color)', textTransform: 'uppercase', WebkitTextStroke: '2px black' }}>
        {data.word}
      </h1>
      <span style={{ 
        display: 'inline-block',
        backgroundColor: '#000', 
        color: '#fff', 
        padding: '5px 10px', 
        fontFamily: "'Bangers', cursive",
        fontSize: '1.2rem',
        marginBottom: '20px'
      }}>
        [{data.partOfSpeech}]
      </span>

      <div style={{ fontSize: '1.5rem', marginBottom: '20px', lineHeight: '1.4' }}>
        <strong>Meaning:</strong> {data.meaning}
      </div>

      <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
        {data.synonyms !== "-" && data.synonyms !== "" && (
          <div style={{ flex: 1, backgroundColor: '#e0f7fa', padding: '15px', border: '3px solid #000', boxShadow: '4px 4px 0px #000' }}>
            <strong>Synonyms:</strong> <br/>{data.synonyms}
          </div>
        )}
        
        {data.antonyms !== "-" && data.antonyms !== "" && (
          <div style={{ flex: 1, backgroundColor: '#ffebee', padding: '15px', border: '3px solid #000', boxShadow: '4px 4px 0px #000' }}>
            <strong>Antonyms:</strong> <br/>{data.antonyms}
          </div>
        )}
      </div>
    </div>
  );
}
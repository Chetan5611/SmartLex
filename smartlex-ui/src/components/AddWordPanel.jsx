import { useState } from 'react';

export default function AddWordPanel({ onAddSuccess }) {
  const [formData, setFormData] = useState({
    w: '',
    m: '',
    s: '',
    a: '',
    p: ''
  });
  const [status, setStatus] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.w.trim() || !formData.m.trim()) {
      setStatus('Word and Meaning are required!');
      return;
    }

    setStatus('Adding to Dictionary...');

    try {
      const formBody = new URLSearchParams();
      formBody.append('w', formData.w.trim());
      formBody.append('m', formData.m.trim());
      formBody.append('s', formData.s.trim());
      formBody.append('a', formData.a.trim());
      formBody.append('p', formData.p.trim());

      const response = await fetch('http://localhost:18080/add', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formBody.toString()
      });

      const data = await response.json();
      if (data.success) {
        setStatus(`POW! '${formData.w}' was added!`);
        setFormData({ w: '', m: '', s: '', a: '', p: '' });
        if (onAddSuccess) {
          setTimeout(() => {
            setStatus('');
            onAddSuccess(formData.w);
          }, 2000);
        }
      } else {
        setStatus(`BAM! Error: ${data.error}`);
      }
    } catch (error) {
      console.error(error);
      setStatus("ZAP! Network error. Is the server running?");
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '12px',
    fontSize: '1.2rem',
    fontFamily: "'Comic Neue', cursive",
    border: '4px solid #000',
    borderRadius: '0',
    outline: 'none',
    boxShadow: '4px 4px 0px #000',
    marginBottom: '15px'
  };

  return (
    <div className="comic-panel" style={{ padding: '30px', marginBottom: '30px', backgroundColor: '#fff' }}>
      <h2 style={{ fontSize: '2rem', marginBottom: '15px' }}>Add a New Word!</h2>
      
      <form onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
          <div>
            <label style={{ fontWeight: 'bold' }}>Word*</label>
            <input 
              name="w" type="text" value={formData.w} onChange={handleChange} 
              placeholder="e.g. superhero" style={inputStyle} required 
            />
          </div>
          <div>
            <label style={{ fontWeight: 'bold' }}>Part of Speech</label>
            <input 
              name="p" type="text" value={formData.p} onChange={handleChange} 
              placeholder="e.g. noun, verb..." style={inputStyle} 
            />
          </div>
        </div>

        <div>
          <label style={{ fontWeight: 'bold' }}>Meaning*</label>
          <textarea 
            name="m" value={formData.m} onChange={handleChange} 
            placeholder="What does it mean?" 
            style={{ ...inputStyle, resize: 'vertical', minHeight: '80px' }} required 
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
          <div>
            <label style={{ fontWeight: 'bold' }}>Synonyms</label>
            <input 
              name="s" type="text" value={formData.s} onChange={handleChange} 
              placeholder="Comma separated" style={inputStyle} 
            />
          </div>
          <div>
            <label style={{ fontWeight: 'bold' }}>Antonyms</label>
            <input 
              name="a" type="text" value={formData.a} onChange={handleChange} 
              placeholder="Comma separated" style={inputStyle} 
            />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px' }}>
          <button type="submit" className="comic-button">
            SMASH TO ADD!
          </button>
          
          {status && (
            <div style={{ 
              fontWeight: 'bold', 
              fontSize: '1.2rem', 
              color: status.includes('Error') || status.includes('ZAP') ? 'red' : 'green',
              textShadow: '1px 1px 0px #000'
            }}>
              {status}
            </div>
          )}
        </div>
      </form>
    </div>
  );
}

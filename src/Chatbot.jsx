import React, { useState } from 'react';

const LANGUAGES = {
  uz: {
    name: 'Uzbek',
    placeholder: 'Savol yozing...'
    },
  en: {
    name: 'English',
    placeholder: 'Type your question...'
    },
  ru: {
    name: 'Russian',
    placeholder: 'Введите ваш вопрос...'
    }
};

function Chatbot() {
  const [messages, setMessages] = useState([
    { role: 'bot', text: 'Welcome to Zinvest AI! Ask me anything about finance.' }
  ]);
  const [input, setInput] = useState('');
  const [lang, setLang] = useState('en');

  const handleSend = () => {
    if (!input.trim()) return;
    setMessages([...messages, { role: 'user', text: input }]);
    // Simulate bot reply
    setTimeout(() => {
      setMessages(msgs => [...msgs, { role: 'bot', text: 'This is a sample answer in ' + LANGUAGES[lang].name + '.' }]);
    }, 800);
    setInput('');
  };

  return (
    <div style={{ maxWidth: 600, margin: '40px auto', borderRadius: 12, boxShadow: '0 4px 24px #0001', background: '#fff', padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <h2>Zinvest AI Chatbot</h2>
        <select value={lang} onChange={e => setLang(e.target.value)}>
          {Object.entries(LANGUAGES).map(([code, { name }]) => (
            <option key={code} value={code}>{name}</option>
          ))}
        </select>
      </div>
      <div style={{ minHeight: 200, marginBottom: 16, background: '#f9f9f9', borderRadius: 8, padding: 12 }}>
        {messages.map((msg, i) => (
          <div key={i} style={{ textAlign: msg.role === 'bot' ? 'left' : 'right', margin: '8px 0' }}>
            <span style={{ color: msg.role === 'bot' ? '#10b981' : '#333', fontWeight: msg.role === 'bot' ? 'bold' : 'normal' }}>{msg.role === 'bot' ? 'AI: ' : 'You: '}</span>
            {msg.text}
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        <input
          style={{ flex: 1, padding: 10, borderRadius: 6, border: '1px solid #ddd' }}
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder={LANGUAGES[lang].placeholder}
          onKeyDown={e => e.key === 'Enter' && handleSend()}
        />
        <button style={{ padding: '10px 18px', borderRadius: 6, background: '#10b981', color: '#fff', border: 'none' }} onClick={handleSend}>Send</button>
      </div>
    </div>
  );
}

export default Chatbot;

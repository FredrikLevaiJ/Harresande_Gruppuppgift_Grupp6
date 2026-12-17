import { useState } from 'react';
import Login from './components/Login';

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);

  if (!currentUser) {
    return <Login onLogin={setCurrentUser} />;
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '1rem' }}>
      <header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '1px solid #ccc',
          paddingBottom: '0.75rem',
        }}
      >
        <span>
          Inloggad som: <strong>{currentUser.name}</strong> ({currentUser.role})
        </span>
        <button onClick={() => setCurrentUser(null)}>Logga ut</button>
      </header>

      <main style={{ marginTop: '1.5rem' }}>
        <h2>Välkommen, {currentUser.name}!</h2>
        <p>Här kommer dagens bokningar och funktioner hamna i kommande issues.</p>
      </main>
    </div>
  );
}
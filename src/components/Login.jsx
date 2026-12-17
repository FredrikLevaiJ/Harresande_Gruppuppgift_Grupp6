const STAFF = [
  { id: 1, name: 'Britt-Marie', role: 'Ägare' },
  { id: 2, name: 'Ronny', role: 'Frisör' },
  { id: 3, name: 'Kim', role: 'Frisör' },
  { id: 4, name: 'Laila', role: 'Frisör' },
];

export default function Login({ onLogin }) {
  return (
    <div style={{ maxWidth: '400px', margin: '3rem auto', textAlign: 'center' }}>
      <h1>Hårresande AB</h1>
      <p>Välj vem du vill logga in som:</p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {STAFF.map((person) => (
          <button
            key={person.id}
            onClick={() => onLogin(person)}
            style={{ padding: '0.75rem', fontSize: '1rem', cursor: 'pointer' }}
          >
            {person.name} ({person.role})
          </button>
        ))}
      </div>
    </div>
  );
}
import { useState } from 'react';

export default function CustomerPage({ customers, onAddCustomer }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!name.trim() || !phone.trim() || !email.trim()) {
      setError('Du måste ange både namn, telefonnummer och e-postadress.');
      return;
    }

    onAddCustomer({
      id: Date.now(),
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
    });

    setName('');
    setPhone('');
    setEmail('');
    setError('');
  };

  return (
    <section>
      <h2>Registrera ny kund</h2>

      <form
        onSubmit={handleSubmit}
        style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxWidth: '400px' }}
      >
        <input
          type="text"
          placeholder="Namn (t.ex. Anna Andersson)"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          type="tel"
          placeholder="Telefonnummer (t.ex. 070-1234567)"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        <input
          type="email"
          placeholder="E-postadress (t.ex. anna@exempel.se)"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        {error && <p style={{ color: 'red', margin: 0 }}>{error}</p>}

        <button type="submit" style={{ padding: '0.5rem', cursor: 'pointer' }}>
          Spara kund
        </button>
      </form>

      <h3 style={{ marginTop: '2rem' }}>Registrerade kunder ({customers.length})</h3>
      <ul style={{ paddingLeft: '1.25rem' }}>
        {customers.map((c) => (
          <li key={c.id} style={{ marginBottom: '0.5rem' }}>
            <strong>{c.name}</strong> – {c.phone} ({c.email})
          </li>
        ))}
      </ul>
    </section>
  );
}
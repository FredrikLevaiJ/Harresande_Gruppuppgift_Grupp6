import { useState } from 'react';
import Login from './components/Login';
import DailyOverview from './components/DailyOverview';

const INITIAL_BOOKINGS = [
  { id: 1, time: '09:00', customer: 'Anna Andersson (070-1112233)', stylist: 'Ronny', treatment: 'Färgning (180 min)' },
  { id: 2, time: '10:30', customer: 'Erik Svensson', stylist: 'Kim', treatment: 'Klippning (45 min)' },
  { id: 3, time: '13:00', customer: 'Anna Andersson (070-9998877)', stylist: 'Laila', treatment: 'Slingor (120 min)' },
];

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [bookings, setBookings] = useState(INITIAL_BOOKINGS);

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
        <DailyOverview bookings={bookings} currentUser={currentUser} />
      </main>
    </div>
  );
}
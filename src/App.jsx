import { useState } from 'react';
import Login from './components/Login';
import DailyOverview from './components/DailyOverview';
import CustomerPage from './components/CustomerPage';

const INITIAL_CUSTOMERS = [
  { id: 1, name: 'Anna Andersson', phone: '070-1112233', email: 'anna.a@exempel.se' },
  { id: 2, name: 'Anna Andersson', phone: '070-9998877', email: 'anna.ny@exempel.se' },
  { id: 3, name: 'Erik Svensson', phone: '073-5554433', email: 'erik@exempel.se' },
];

const INITIAL_BOOKINGS = [
  { id: 1, time: '09:00', customer: 'Anna Andersson (070-1112233)', stylist: 'Ronny', treatment: 'Färgning (180 min)' },
  { id: 2, time: '10:30', customer: 'Erik Svensson', stylist: 'Kim', treatment: 'Klippning (45 min)' },
  { id: 3, time: '13:00', customer: 'Anna Andersson (070-9998877)', stylist: 'Laila', treatment: 'Slingor (120 min)' },
];

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [customers, setCustomers] = useState(INITIAL_CUSTOMERS);
  const [bookings, setBookings] = useState(INITIAL_BOOKINGS);

  const handleAddCustomer = (newCustomer) => {
    setCustomers((prev) => [...prev, newCustomer]);
  };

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

      <nav style={{ display: 'flex', gap: '0.5rem', margin: '1rem 0' }}>
        <button onClick={() => setActiveTab('overview')}>Dagens bokningar</button>
        <button onClick={() => setActiveTab('customers')}>Kunder</button>
      </nav>

      <main>
        {activeTab === 'overview' && (
          <DailyOverview bookings={bookings} currentUser={currentUser} />
        )}
        {activeTab === 'customers' && (
          <CustomerPage customers={customers} onAddCustomer={handleAddCustomer} />
        )}
      </main>
    </div>
  );
}
import { useState, useEffect } from 'react';
import Login from './components/Login';
import DailyOverview from './components/DailyOverview';
import CustomerPage from './components/CustomerPage';
import BookingForm from './components/BookingForm'; 
import './App.css'; 

const TODAY = new Date().toISOString().split('T')[0];

const INITIAL_CUSTOMERS = [
  { id: 1, name: 'Anna Andersson', phone: '070-1112233', email: 'anna.a@exempel.se' },
  { id: 2, name: 'Anna Andersson', phone: '070-9998877', email: 'anna.ny@exempel.se' },
  { id: 3, name: 'Erik Svensson', phone: '073-5554433', email: 'erik@exempel.se' },
];

const INITIAL_BOOKINGS = [
  { id: 1, date: TODAY, time: '09:00', customer: 'Anna Andersson (070-1112233)', stylist: 'Ronny', treatment: 'Färgning (180 min)', duration: 180, price: 1400, paid: true, paymentMethod: 'Swish (förväg)' },
  { id: 2, date: TODAY, time: '10:30', customer: 'Erik Svensson', stylist: 'Kim', treatment: 'Klippning (45 min)', duration: 45, price: 450, paid: false, paymentMethod: 'Betalar på plats' },
  { id: 3, date: TODAY, time: '13:00', customer: 'Anna Andersson (070-9998877)', stylist: 'Laila', treatment: 'Slingor (120 min)', duration: 120, price: 1200, paid: false, paymentMethod: 'Betalar på plats' },
];

// Hjälpfunktion för att läsa från localStorage vid start
function loadFromStorage(key, fallback) {
  const saved = localStorage.getItem(key);
  return saved ? JSON.parse(saved) : fallback;
}

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  const [customers, setCustomers] = useState(() =>
    loadFromStorage('harresande_customers', INITIAL_CUSTOMERS)
  );
const [bookings, setBookings] = useState(() =>
  loadFromStorage('harresande_bookings', INITIAL_BOOKINGS)
);

  // Spara automatiskt till localStorage varje gång listorna ändras
  useEffect(() => {
    localStorage.setItem('harresande_customers', JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem('harresande_bookings', JSON.stringify(bookings));
  }, [bookings]);

  const handleAddCustomer = (newCustomer) => {
    setCustomers((prev) => [...prev, newCustomer]);
  };
  const handleAddBooking = (newBooking) => {
  setBookings((prev) =>
    [...prev, newBooking].sort((a, b) => a.time.localeCompare(b.time))
  );
};
const handleMarkAsPaid = (bookingId, method) => {
  setBookings((prev) =>
    prev.map((b) =>
      b.id === bookingId
        ? { ...b, paid: true, paymentMethod: `${method} (på plats)` }
        : b
    )
  );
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
  <button
    className={activeTab === 'overview' ? 'active-tab' : ''}
    onClick={() => setActiveTab('overview')}
  >
    Dagens bokningar
  </button>
  <button
    className={activeTab === 'new-booking' ? 'active-tab' : ''}
    onClick={() => setActiveTab('new-booking')}
  >
    Ny bokning
  </button>
  <button
    className={activeTab === 'customers' ? 'active-tab' : ''}
    onClick={() => setActiveTab('customers')}
  >
    Kunder
  </button>
</nav>

<main>
  {activeTab === 'overview' && (
    <DailyOverview
  bookings={bookings}
  currentUser={currentUser}
  onMarkAsPaid={handleMarkAsPaid}
/>
  )}
  {activeTab === 'new-booking' && (
    <BookingForm
      customers={customers}
      bookings={bookings}
      currentUser={currentUser}
      onAddBooking={handleAddBooking}
    />
  )}
  {activeTab === 'customers' && (
    <CustomerPage customers={customers} onAddCustomer={handleAddCustomer} />
  )}
</main>
    </div>
  );
}
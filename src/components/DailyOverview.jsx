import { useState } from 'react';

export default function DailyOverview({ bookings, currentUser, onMarkAsPaid }) {
  const [selectedStylist, setSelectedStylist] = useState('Alla');

  const stylists = ['Alla', 'Britt-Marie', 'Ronny', 'Kim', 'Laila'];

  const filteredBookings =
    selectedStylist === 'Alla'
      ? bookings
      : bookings.filter((b) => b.stylist === selectedStylist);

  return (
    <section>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1rem',
        }}
      >
        <h2>Dagens bokningar</h2>

        <label>
          Filtrera frisör:{' '}
          <select
            value={selectedStylist}
            onChange={(e) => setSelectedStylist(e.target.value)}
          >
            {stylists.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>
      </div>

      {filteredBookings.length === 0 ? (
        <p>Inga bokningar hittades.</p>
      ) : (
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #ccc', textAlign: 'left' }}>
              <th style={{ padding: '0.5rem' }}>Tid</th>
              <th style={{ padding: '0.5rem' }}>Kund</th>
              <th style={{ padding: '0.5rem' }}>Frisör</th>
              <th style={{ padding: '0.5rem' }}>Behandling</th>
              <th style={{ padding: '0.5rem' }}>Pris</th>
              <th style={{ padding: '0.5rem' }}>Betalning</th>
            </tr>
          </thead>
          <tbody>
            {filteredBookings.map((booking) => (
              <tr key={booking.id} style={{ borderBottom: '1px solid #eee' }}>
                <td style={{ padding: '0.5rem' }}>{booking.time}</td>
                <td style={{ padding: '0.5rem' }}>{booking.customer}</td>
                <td style={{ padding: '0.5rem' }}>
                  {booking.stylist}
                  {booking.stylist === currentUser.name ? ' (Du)' : ''}
                </td>
                <td style={{ padding: '0.5rem' }}>{booking.treatment}</td>
                <td style={{ padding: '0.5rem' }}>{booking.price ? `${booking.price} kr` : '-'}</td>
                <td style={{ padding: '0.5rem' }}>
                    {booking.paid ? (
                        <span style={{ color: 'green', fontWeight: 'bold' }}>
                        Betald – {booking.paymentMethod}
                        </span>
                    ) : (
                        <div>
                        <span style={{ color: 'crimson', fontWeight: 'bold' }}>
                            Obetald (På plats)
                        </span>
                        <div style={{ marginTop: '0.25rem', display: 'flex', gap: '0.25rem' }}>
                            <button onClick={() => onMarkAsPaid(booking.id, 'Swish')}>
                            Betald Swish
                            </button>
                            <button onClick={() => onMarkAsPaid(booking.id, 'Kort')}>
                            Betald Kort
                            </button>
                        </div>
                        </div>
                    )}
                    </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
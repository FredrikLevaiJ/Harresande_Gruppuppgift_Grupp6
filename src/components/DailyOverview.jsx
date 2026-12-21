import { useState } from 'react';

const STYLISTS = ['Britt-Marie', 'Ronny', 'Kim', 'Laila'];
const HOURS = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'];
const HOUR_HEIGHT = 75; // Pixlar per timme i kalendern
const TODAY = new Date().toISOString().split('T')[0];

function timeToMinutes(timeStr) {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
}

export default function DailyOverview({ bookings, currentUser, onMarkAsPaid }) {
  const [selectedStylist, setSelectedStylist] = useState('Alla');
  const [viewMode, setViewMode] = useState('calendar'); // 'calendar' eller 'list'
  const [selectedBookingId, setSelectedBookingId] = useState(null);
  const [selectedDate, setSelectedDate] = useState(TODAY);

  const filteredBookings = bookings.filter((b) => {
    const bookingDate = b.date || TODAY;
    const matchesDate = bookingDate === selectedDate;
    const matchesStylist = selectedStylist === 'Alla' || b.stylist === selectedStylist;
    return matchesDate && matchesStylist;
  });

  const visibleStylists =
    selectedStylist === 'Alla' ? STYLISTS : [selectedStylist];

  const selectedBooking = bookings.find((b) => b.id === selectedBookingId);

  return (
    <section>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          marginBottom: '1rem',
        }}
      >
        <h2 style={{ margin: 0 }}>Dagens bokningar</h2>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: '0.4rem' }}>
            <button
              className={viewMode === 'calendar' ? 'active-tab' : 'secondary-btn'}
              onClick={() => setViewMode('calendar')}
            >
              Kalendervy
            </button>
            <button
              className={viewMode === 'list' ? 'active-tab' : 'secondary-btn'}
              onClick={() => setViewMode('list')}
            >
              Listvy
            </button>
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            Frisör:
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              Datum:
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                style={{ width: 'auto', margin: 0 }}
              />
            </label>
            <select
              value={selectedStylist}
              onChange={(e) => setSelectedStylist(e.target.value)}
              style={{ width: 'auto', margin: 0 }}
            >
              <option value="Alla">Alla</option>
              {STYLISTS.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {viewMode === 'calendar' ? (
        <>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: 0 }}>
            Klicka på en bokning i kalendern för att registrera betalning.
          </p>

          <div className="calendar-wrapper">
            <div
              className="calendar-header"
              style={{
                gridTemplateColumns: `65px repeat(${visibleStylists.length}, 1fr)`,
              }}
            >
              <div className="calendar-corner">Tid</div>
              {visibleStylists.map((stylist) => (
                <div key={stylist} className="calendar-stylist-header">
                  {stylist}
                  {stylist === currentUser.name ? ' (Du)' : ''}
                </div>
              ))}
            </div>

            <div
              className="calendar-body"
              style={{
                gridTemplateColumns: `65px repeat(${visibleStylists.length}, 1fr)`,
                height: `${(HOURS.length - 1) * HOUR_HEIGHT}px`,
              }}
            >
              <div className="calendar-time-col">
                {HOURS.slice(0, -1).map((hour) => (
                  <div
                    key={hour}
                    className="calendar-time-slot"
                    style={{ height: `${HOUR_HEIGHT}px` }}
                  >
                    {hour}
                  </div>
                ))}
              </div>

              {visibleStylists.map((stylist) => {
                const stylistBookings = filteredBookings.filter(
                  (b) => b.stylist === stylist
                );

                return (
                  <div key={stylist} className="calendar-stylist-col">
                    {HOURS.slice(0, -1).map((hour) => (
                      <div
                        key={hour}
                        className="calendar-hour-line"
                        style={{ height: `${HOUR_HEIGHT}px` }}
                      />
                    ))}

                    {stylistBookings.map((booking) => {
                      const startMin = timeToMinutes(booking.time) - 9 * 60;
                      const duration = booking.duration || 60;
                      const top = (startMin / 60) * HOUR_HEIGHT;
                      const height = Math.max((duration / 60) * HOUR_HEIGHT - 4, 46);

                      return (
                        <div
                          key={booking.id}
                          className={`calendar-event ${booking.paid ? 'paid' : 'unpaid'}`}
                          style={{ top: `${top + 2}px`, height: `${height}px` }}
                          onClick={() => setSelectedBookingId(booking.id)}
                          title="Klicka för att hantera betalning"
                        >
                          <div className="calendar-event-time">
                            <strong>{booking.time}</strong> · {booking.price ? `${booking.price} kr` : ''}
                          </div>
                          <div className="calendar-event-customer">{booking.customer}</div>
                          <div className="calendar-event-treatment">{booking.treatment}</div>
                          <div className="calendar-event-status">
                            {booking.paid ? 'Betald' : 'Obetald – klicka'}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </>
      ) : filteredBookings.length === 0 ? (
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
                <td style={{ padding: '0.5rem' }}>
                  {booking.price ? `${booking.price} kr` : '-'}
                </td>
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

      {/* Modal för att hantera betalning direkt från kalendern */}
      {selectedBooking && (
        <div
          className="modal-overlay"
          onClick={() => setSelectedBookingId(null)}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3>Hantera betalning</h3>
            <p><strong>Kund:</strong> {selectedBooking.customer}</p>
            <p><strong>Tid:</strong> {selectedBooking.time} hos {selectedBooking.stylist}</p>
            <p><strong>Behandling:</strong> {selectedBooking.treatment}</p>
            <p><strong>Pris:</strong> {selectedBooking.price ? `${selectedBooking.price} kr` : '-'}</p>

            <div style={{ margin: '1rem 0' }}>
              {selectedBooking.paid ? (
                <p style={{ color: 'green', fontWeight: 'bold', margin: 0 }}>
                  Betald – {selectedBooking.paymentMethod}
                </p>
              ) : (
                <div>
                  <p style={{ color: 'crimson', fontWeight: 'bold', marginBottom: '0.75rem' }}>
                    Status: Obetald (Betalar på plats)
                  </p>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button onClick={() => onMarkAsPaid(selectedBooking.id, 'Swish')}>
                      Betald med Swish
                    </button>
                    <button onClick={() => onMarkAsPaid(selectedBooking.id, 'Kort')}>
                      Betald med Kort
                    </button>
                  </div>
                </div>
              )}
            </div>

            <button
              className="secondary-btn"
              onClick={() => setSelectedBookingId(null)}
            >
              Stäng
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
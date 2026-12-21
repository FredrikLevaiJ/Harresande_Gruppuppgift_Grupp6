import { useState } from 'react';
import { TREATMENTS } from '../data/treatments';

const TODAY = new Date().toISOString().split('T')[0];
const STYLISTS = ['Britt-Marie', 'Ronny', 'Kim', 'Laila'];

const TIME_SLOTS = [
  '09:00', '10:00', '10:30', '11:00',
  '13:00', '14:00', '15:00', '16:00',
];

function timeToMinutes(timeStr) {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
}

// Kollar om en ny bokning överlappar med befintliga bokningar för samma frisör och datum
function hasOverlap(bookings, stylist, date, startTime, duration) {
  const newStart = timeToMinutes(startTime);
  const newEnd = newStart + duration;

  return bookings.some((b) => {
    const bookingDate = b.date || TODAY;
    if (b.stylist !== stylist || bookingDate !== date) return false;
    const existingStart = timeToMinutes(b.time);
    const existingEnd = existingStart + (b.duration || 60);
    return newStart < existingEnd && newEnd > existingStart;
  });
}

export default function BookingForm({ customers, bookings, currentUser, onAddBooking }) {
  const [customer, setCustomer] = useState(
    customers[0] ? `${customers[0].name} (${customers[0].phone})` : ''
  );
  const [stylist, setStylist] = useState(currentUser.name);
  const [selectedTreatmentIds, setSelectedTreatmentIds] = useState([TREATMENTS[0].id]);
  const [date, setDate] = useState(TODAY);
  const [time, setTime] = useState('');
  const [paymentOption, setPaymentOption] = useState('på_plats');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const selectedTreatments = TREATMENTS.filter((t) =>
    selectedTreatmentIds.includes(t.id)
  );
  const totalDuration = selectedTreatments.reduce((sum, t) => sum + t.duration, 0);
  const totalPrice = selectedTreatments.reduce((sum, t) => sum + t.price, 0);
  const treatmentNames = selectedTreatments.map((t) => t.name).join(' + ');

  const handleToggleTreatment = (id) => {
    setSelectedTreatmentIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    setTime(''); // Nollställ vald tid när behandlingarna ändras
  };

  const availableSlots =
    totalDuration > 0
      ? TIME_SLOTS.filter(
          (slot) => !hasOverlap(bookings, stylist, date, slot, totalDuration)
        )
      : [];
  const noAvailableTimes = totalDuration > 0 && availableSlots.length === 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (selectedTreatments.length === 0) {
      setError('Välj minst en behandling.');
      return;
    }

    if (!customer || !date || !time) {
      setError('Välj kund, datum och en ledig tid.');
      return;
    }

    if (hasOverlap(bookings, stylist, date, time, totalDuration)) {
      setError(
        `${stylist} har redan en bokning som överlappar med ${time} den ${date} (${totalDuration} min). Välj en annan tid eller ett annat datum.`
      );
      return;
    }

    const nextId = bookings.length > 0 ? Math.max(...bookings.map((b) => b.id)) + 1 : 1;

    onAddBooking({
      id: nextId,
      date,
      time,
      customer,
      stylist,
      treatment: `${treatmentNames} (${totalDuration} min)`,
      duration: totalDuration,
      price: totalPrice,
      paid: paymentOption !== 'på_plats',
      paymentMethod:
        paymentOption === 'swish'
          ? 'Swish (förväg)'
          : paymentOption === 'kort'
          ? 'Kort (förväg)'
          : 'Betalar på plats',
    });

    setTime('');
    setSuccess(
      `Bokning sparad: ${treatmentNames} (${totalDuration} min, ${totalPrice} kr) hos ${stylist} den ${date} kl. ${time}!`
    );
  };

  return (
    <section>
      <h2>Ny bokning</h2>

      <form
        onSubmit={handleSubmit}
        style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxWidth: '400px' }}
      >
        <label>
          Kund:
          <select
            value={customer}
            onChange={(e) => setCustomer(e.target.value)}
            style={{ display: 'block', width: '100%', padding: '0.4rem' }}
          >
            {customers.map((c) => {
              const label = `${c.name} (${c.phone})`;
              return (
                <option key={c.id} value={label}>
                  {label}
                </option>
              );
            })}
          </select>
        </label>

        <label>
          Frisör:
          <select
            value={stylist}
            onChange={(e) => {
              setStylist(e.target.value);
              setTime('');
            }}
            style={{ display: 'block', width: '100%', padding: '0.4rem' }}
          >
            {STYLISTS.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>

        <div>
          <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            Behandlingar (välj en eller flera):
          </span>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '0.4rem',
              marginTop: '0.4rem',
              padding: '0.6rem',
              border: '1px solid #d5cbc2',
              borderRadius: '6px',
              backgroundColor: '#ffffff',
            }}
          >
            {TREATMENTS.map((t) => (
              <label
                key={t.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontWeight: 'normal',
                  color: 'var(--text-main)',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  checked={selectedTreatmentIds.includes(t.id)}
                  onChange={() => handleToggleTreatment(t.id)}
                  style={{ width: 'auto', margin: 0 }}
                />
                <span>
                  {t.name} – {t.duration} min ({t.price} kr)
                </span>
              </label>
            ))}
          </div>
          {selectedTreatments.length > 0 && (
            <p style={{ fontSize: '0.85rem', margin: '0.4rem 0 0', color: 'var(--text-muted)' }}>
              Valt: <strong>{totalDuration} min</strong> · <strong>{totalPrice} kr</strong>
            </p>
          )}
        </div>

        <label>
          Datum:
          <input
            type="date"
            value={date}
            min={TODAY}
            onChange={(e) => {
              setDate(e.target.value);
              setTime('');
            }}
            style={{ display: 'block', width: '100%', padding: '0.4rem' }}
          />
        </label>

        {noAvailableTimes && (
          <p style={{ color: 'crimson', fontWeight: 'bold', margin: 0, fontSize: '0.9rem' }}>
            Inga lediga tider för valda behandlingar ({totalDuration} min) hos {stylist} den {date}. Välj ett annat datum eller en annan frisör.
          </p>
        )}

        <label>
          Tid:
          <select
            value={time}
            onChange={(e) => setTime(e.target.value)}
            disabled={noAvailableTimes || selectedTreatments.length === 0}
            style={{ display: 'block', width: '100%', padding: '0.4rem' }}
          >
            <option value="">
              {selectedTreatments.length === 0
                ? '-- Välj minst en behandling först --'
                : noAvailableTimes
                ? '-- Inga lediga tider detta datum --'
                : '-- Välj en ledig tid --'}
            </option>
            {TIME_SLOTS.map((slot) => {
              const isBlocked = hasOverlap(bookings, stylist, date, slot, totalDuration);
              return (
                <option key={slot} value={slot} disabled={isBlocked}>
                  {slot} {isBlocked ? '(Upptagen / Överlappar)' : ''}
                </option>
              );
            })}
          </select>
        </label>

        <label>
          Betalning:
          <select
            value={paymentOption}
            onChange={(e) => setPaymentOption(e.target.value)}
            style={{ display: 'block', width: '100%', padding: '0.4rem' }}
          >
            <option value="på_plats">Betala på plats</option>
            <option value="swish">Betala direkt i förväg (Swish)</option>
            <option value="kort">Betala direkt i förväg (Kort)</option>
          </select>
        </label>

        {error && <p style={{ color: 'red', margin: 0 }}>{error}</p>}
        {success && <p style={{ color: 'green', margin: 0 }}>{success}</p>}

        <button
          type="submit"
          disabled={noAvailableTimes || selectedTreatments.length === 0}
          style={{
            padding: '0.5rem',
            cursor:
              noAvailableTimes || selectedTreatments.length === 0
                ? 'not-allowed'
                : 'pointer',
            opacity: noAvailableTimes || selectedTreatments.length === 0 ? 0.6 : 1,
          }}
        >
          Boka tid ({totalPrice} kr)
        </button>
      </form>
    </section>
  );
}
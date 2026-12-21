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
  const [treatmentId, setTreatmentId] = useState(TREATMENTS[0].id);
  const [date, setDate] = useState(TODAY);
  const [time, setTime] = useState('');
  const [paymentOption, setPaymentOption] = useState('på_plats');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const selectedTreatment = TREATMENTS.find((t) => t.id === Number(treatmentId));

  // Räkna ut vilka tider som faktiskt är lediga för vald frisör, datum och behandling
  const availableSlots = TIME_SLOTS.filter(
    (slot) => !hasOverlap(bookings, stylist, date, slot, selectedTreatment.duration)
  );
  const noAvailableTimes = availableSlots.length === 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!customer || !date || !time) {
      setError('Välj kund, datum och en ledig tid.');
      return;
    }

    if (hasOverlap(bookings, stylist, date, time, selectedTreatment.duration)) {
      setError(
        `${stylist} har redan en bokning som överlappar med ${time} den ${date}. Välj en annan tid eller ett annat datum.`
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
      treatment: `${selectedTreatment.name} (${selectedTreatment.duration} min)`,
      duration: selectedTreatment.duration,
      price: selectedTreatment.price,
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
      `Bokning sparad: ${selectedTreatment.name} (${selectedTreatment.duration} min, ${selectedTreatment.price} kr) hos ${stylist} den ${date} kl. ${time}!`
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

        <label>
          Behandling:
          <select
            value={treatmentId}
            onChange={(e) => {
              setTreatmentId(e.target.value);
              setTime('');
            }}
            style={{ display: 'block', width: '100%', padding: '0.4rem' }}
          >
            {TREATMENTS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} – {t.duration} min ({t.price} kr)
              </option>
            ))}
          </select>
        </label>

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
            Inga lediga tider för {selectedTreatment.name} ({selectedTreatment.duration} min) hos {stylist} den {date}. Välj ett annat datum eller en annan frisör.
          </p>
        )}

        <label>
          Tid:
          <select
            value={time}
            onChange={(e) => setTime(e.target.value)}
            disabled={noAvailableTimes}
            style={{ display: 'block', width: '100%', padding: '0.4rem' }}
          >
            <option value="">
              {noAvailableTimes ? '-- Inga lediga tider detta datum --' : '-- Välj en ledig tid --'}
            </option>
            {TIME_SLOTS.map((slot) => {
              const isBlocked = hasOverlap(bookings, stylist, date, slot, selectedTreatment.duration);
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
          disabled={noAvailableTimes}
          style={{
            padding: '0.5rem',
            cursor: noAvailableTimes ? 'not-allowed' : 'pointer',
            opacity: noAvailableTimes ? 0.6 : 1,
          }}
        >
          Boka tid ({selectedTreatment.price} kr)
        </button>
      </form>
    </section>
  );
}
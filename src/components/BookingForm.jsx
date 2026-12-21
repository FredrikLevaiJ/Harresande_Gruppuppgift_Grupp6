import { useState } from 'react';
import { TREATMENTS } from '../data/treatments';

const STYLISTS = ['Britt-Marie', 'Ronny', 'Kim', 'Laila'];

const TIME_SLOTS = [
  '09:00', '10:00', '10:30', '11:00',
  '13:00', '14:00', '15:00', '16:00',
];

// Omvandlar t.ex. "09:30" till minuter sedan midnatt (570)
function timeToMinutes(timeStr) {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
}

// Kollar om en ny bokning (start + längd) överlappar med någon befintlig bokning för frisören
function hasOverlap(bookings, stylist, startTime, duration) {
  const newStart = timeToMinutes(startTime);
  const newEnd = newStart + duration;

  return bookings.some((b) => {
    if (b.stylist !== stylist) return false;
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
  const [time, setTime] = useState('');
  const [paymentOption, setPaymentOption] = useState('på_plats');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const selectedTreatment = TREATMENTS.find((t) => t.id === Number(treatmentId));

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!customer || !time) {
      setError('Välj både kund och en ledig tid.');
      return;
    }

    if (hasOverlap(bookings, stylist, time, selectedTreatment.duration)) {
      setError(
        `${stylist} har redan en bokning som överlappar med ${time} (${selectedTreatment.duration} min). Välj en annan tid.`
      );
      return;
    }

    const nextId = bookings.length > 0 ? Math.max(...bookings.map((b) => b.id)) + 1 : 1;

    onAddBooking({
      id: nextId,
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
      `Bokning sparad: ${selectedTreatment.name} (${selectedTreatment.duration} min, ${selectedTreatment.price} kr) hos ${stylist} kl. ${time}!`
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
              setTime(''); // Nollställ vald tid om ny behandling krockar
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
          Tid:
          <select
            value={time}
            onChange={(e) => setTime(e.target.value)}
            style={{ display: 'block', width: '100%', padding: '0.4rem' }}
          >
            <option value="">-- Välj en ledig tid --</option>
            {TIME_SLOTS.map((slot) => {
              const isBlocked = hasOverlap(bookings, stylist, slot, selectedTreatment.duration);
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

        <button type="submit" style={{ padding: '0.5rem', cursor: 'pointer' }}>
          Boka tid ({selectedTreatment.price} kr)
        </button>
      </form>
    </section>
  );
}
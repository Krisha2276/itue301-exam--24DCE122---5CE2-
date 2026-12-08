/**
 * Lazy-loaded panel reserved for delivery agents to manage parcel status updates.
 */
export default function AgentPanel() {
  return (
    <section className="card" aria-labelledby="agent-heading">
      <h1 id="agent-heading">Agent Panel</h1>
      <p>
        Delivery status update queue placeholder — agents advance parcels from{' '}
        <code>booked</code> → <code>in-transit</code> → <code>out-for-delivery</code> →{' '}
        <code>delivered</code>.
      </p>
    </section>
  );
}

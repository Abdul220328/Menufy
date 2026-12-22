import { useState, useEffect, useCallback } from "react";
import useRestaurant from "../useRestaurant";

const ACTIONS = {
  PLACED: [
    { label: "Accept", next: "CONFIRMED", primary: true },
    { label: "Reject", next: "REJECTED" },
  ],
  CONFIRMED: [{ label: "Start preparing", next: "PREPARING", primary: true }],
  PREPARING: [{ label: "Mark ready", next: "READY", primary: true }],
  READY: [{ label: "Mark served", next: "SERVED", primary: true }],
};

const STATUS_LABEL = {
  PLACED: "New",
  CONFIRMED: "Accepted",
  PREPARING: "Preparing",
  READY: "Ready to serve",
};

function minutesSince(iso, now) {
  return Math.max(0, Math.floor((now - new Date(iso).getTime()) / 60000));
}

function OrderTicket({ order, now, busy, onAction }) {
  const minutes = minutesSince(order.createdAt, now);
  const isNew = order.status === "PLACED";

  return (
    <li
      className={`flex flex-col rounded-2xl border border-line bg-white/50 p-5 ${
        isNew ? "border-l-4 border-l-chilli" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-display text-4xl leading-none">
            Table {order.tableNumber}
          </p>
          <p className="mt-2 text-sm text-muted">
            Order #{order.id} · {minutes === 0 ? "just now" : `${minutes} min ago`}
          </p>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-sm font-medium ${
            isNew ? "bg-chilli text-cream" : "bg-line text-ink"
          }`}
        >
          {STATUS_LABEL[order.status] ?? order.status}
        </span>
      </div>

      <ul className="mt-5 flex-1 border-t border-line">
        {order.items.map((item, index) => (
          <li
            key={index}
            className="border-b border-line py-3 text-lg"
          >
            <span className="font-medium">{item.quantity} ×</span> {item.dishName}
          </li>
        ))}
      </ul>

      <div className="mt-5 flex flex-col gap-2">
        {(ACTIONS[order.status] ?? []).map((action) => (
          <button
            key={action.next}
            onClick={() => onAction(order.id, action.next)}
            disabled={busy}
            className={`rounded-full py-3 text-base font-medium transition active:scale-[0.98] disabled:opacity-50 ${
              action.primary
                ? "bg-chilli text-cream"
                : "border border-line text-ink"
            }`}
          >
            {action.label}
          </button>
        ))}
      </div>
    </li>
  );
}

function KitchenPage() {
  const { restaurant } = useRestaurant(1);
  const [orders, setOrders] = useState([]);
  const [online, setOnline] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [message, setMessage] = useState("");
  const [now, setNow] = useState(Date.now());

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/kitchen/orders?restaurantId=1");
      if (!response.ok) throw new Error("Bad response");
      setOrders(await response.json());
      setOnline(true);
    } catch {
      setOnline(false);
    }
  }, []);

  useEffect(() => {
    load();
    const poll = setInterval(load, 4000);
    const tick = setInterval(() => setNow(Date.now()), 30000);
    return () => {
      clearInterval(poll);
      clearInterval(tick);
    };
  }, [load]);

  async function changeStatus(id, next) {
    setBusyId(id);
    setMessage("");
    try {
      const response = await fetch(`/api/kitchen/orders/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        setMessage(data?.message || "Couldn't update that order.");
      }
    } catch {
      setMessage("Can't reach the server.");
    }
    setBusyId(null);
    load();
  }

  return (
    <main className="mx-auto min-h-dvh max-w-6xl px-6 pb-16">
      <header className="sticky top-0 z-20 -mx-6 flex items-end justify-between bg-cream/90 px-6 py-5 backdrop-blur-md">
        <div>
          <p className="font-display text-xl italic text-muted">Kitchen</p>
          <h1 className="font-display text-4xl leading-none">
            {restaurant?.name}
          </h1>
        </div>
        <div className="text-right text-sm text-muted">
          <p>
            {orders.length} active {orders.length === 1 ? "order" : "orders"}
          </p>
          {!online && <p className="text-nonveg">Reconnecting…</p>}
        </div>
      </header>

      {message && (
        <p role="alert" className="mt-4 text-sm text-nonveg">
          {message}
        </p>
      )}

      {orders.length === 0 ? (
        <p className="mt-24 text-center text-muted">
          No active orders. New ones appear here automatically.
        </p>
      ) : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {orders.map((order) => (
            <OrderTicket
              key={order.id}
              order={order}
              now={now}
              busy={busyId === order.id}
              onAction={changeStatus}
            />
          ))}
        </ul>
      )}
    </main>
  );
}

export default KitchenPage;
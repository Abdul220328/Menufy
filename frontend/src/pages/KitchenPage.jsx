import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import useRestaurant from "../useRestaurant";
import { authFetch, clearSession } from "../auth";
import useLiveUpdates from "../useLiveUpdates";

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
          <p
            className={`mt-2 text-sm ${
              minutes >= 10 && order.status !== "READY"
                ? "font-medium text-chilli"
                : "text-muted"
            }`}
          >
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
          <li key={index} className="border-b border-line py-3 text-lg">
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

function AvailabilitySwitch({ dish, busy, onToggle }) {
  return (
    <button
      role="switch"
      aria-checked={dish.isAvailable}
      aria-label={`${dish.name} availability`}
      disabled={busy}
      onClick={() => onToggle(dish)}
      className={`relative h-7 w-12 shrink-0 rounded-full transition-colors disabled:opacity-50 ${
        dish.isAvailable ? "bg-veg" : "bg-line"
      }`}
    >
      <span
        className={`absolute left-0.5 top-0.5 h-6 w-6 rounded-full bg-cream shadow transition-transform ${
          dish.isAvailable ? "translate-x-5" : "translate-x-0"
        }`}
      />
    </button>
  );
}

function MenuManager() {
  const [menu, setMenu] = useState([]);
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/menu?restaurantId=1");
      if (!response.ok) throw new Error("Bad response");
      setMenu(await response.json());
    } catch {
      setMessage("Can't load the menu.");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function toggle(dish) {
    setBusyId(dish.id);
    setMessage("");
    try {
      const response = await authFetch(
        `/api/kitchen/dishes/${dish.id}/availability`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ available: !dish.isAvailable }),
        }
      );
      if (!response.ok) setMessage("Couldn't update that dish.");
    } catch {
      setMessage("Can't reach the server.");
    }
    setBusyId(null);
    load();
  }

  const q = query.trim().toLowerCase();

  const visibleMenu = menu
    .map((category) => {
      const categoryMatches = category.name.toLowerCase().includes(q);
      return {
        ...category,
        dishes: category.dishes.filter(
          (dish) =>
            q === "" || categoryMatches || dish.name.toLowerCase().includes(q)
        ),
      };
    })
    .filter((category) => category.dishes.length > 0);

  return (
    <div className="mt-6">
      <div className="relative max-w-md">
        <input
          type="text"
          inputMode="search"
          enterKeyHint="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search dishes"
          aria-label="Search dishes"
          className="w-full rounded-full border border-line bg-white/60 px-5 py-3 pr-12 text-base outline-none transition-colors placeholder:text-muted focus:border-ink"
        />
        {query && (
          <button
            onClick={() => setQuery("")}
            aria-label="Clear search"
            className="absolute right-2 top-1/2 h-9 w-9 -translate-y-1/2 rounded-full text-xl leading-none text-muted transition-colors active:bg-line"
          >
            ×
          </button>
        )}
      </div>

      {message && (
        <p role="alert" className="mt-4 text-sm text-nonveg">
          {message}
        </p>
      )}

      {q && visibleMenu.length === 0 && (
        <p className="mt-12 text-muted">Nothing matches “{query}”.</p>
      )}

      <div className="mt-8">
        {visibleMenu.map((category) => (
          <section key={category.id} className="mb-10">
            <h2 className="font-display text-3xl">{category.name}</h2>
            <ul className="mt-3 border-t border-line">
              {category.dishes.map((dish) => (
                <li
                  key={dish.id}
                  className="flex items-center justify-between gap-4 border-b border-line py-4"
                >
                  <div>
                    <p className="text-lg font-medium">{dish.name}</p>
                    <p
                      className={`mt-0.5 text-sm ${
                        dish.isAvailable ? "text-muted" : "font-medium text-chilli"
                      }`}
                    >
                      {dish.isAvailable ? "Available" : "Sold out"}
                    </p>
                  </div>
                  <AvailabilitySwitch
                    dish={dish}
                    busy={busyId === dish.id}
                    onToggle={toggle}
                  />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

function KitchenPage() {
  const navigate = useNavigate();
  const { restaurant } = useRestaurant(1);
  const [tab, setTab] = useState("orders");
  const [orders, setOrders] = useState([]);
  const [online, setOnline] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [message, setMessage] = useState("");
  const [now, setNow] = useState(Date.now());

  const load = useCallback(async () => {
    try {
      const response = await authFetch("/api/kitchen/orders?restaurantId=1");
      if (!response.ok) throw new Error("Bad response");
      setOrders(await response.json());
      setOnline(true);
    } catch {
      setOnline(false);
    }
  }, []);

  useEffect(() => {
    load();
    const poll = setInterval(load, 30000);
    const tick = setInterval(() => setNow(Date.now()), 30000);
    return () => {
      clearInterval(poll);
      clearInterval(tick);
    };
  }, [load]);
  useLiveUpdates("/topic/restaurants/1/orders", load);

  async function changeStatus(id, next) {
    setBusyId(id);
    setMessage("");
    try {
      const response = await authFetch(`/api/kitchen/orders/${id}/status`, {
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

  function signOut() {
    clearSession();
    navigate("/staff/login", { replace: true });
  }

  const tabClass = (name) =>
    `rounded-full px-5 py-2 text-sm font-medium transition-colors ${
      tab === name ? "bg-ink text-cream" : "border border-line text-ink"
    }`;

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
          <button
            onClick={signOut}
            className="mt-1 underline-offset-4 hover:underline"
          >
            Sign out
          </button>
        </div>
      </header>

      <div className="mt-2 flex gap-2">
        <button onClick={() => setTab("orders")} className={tabClass("orders")}>
          Orders ({orders.length})
        </button>
        <button onClick={() => setTab("menu")} className={tabClass("menu")}>
          Menu
        </button>
      </div>

      {tab === "orders" ? (
        <>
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
        </>
      ) : (
        <MenuManager />
      )}
    </main>
  );
}

export default KitchenPage;
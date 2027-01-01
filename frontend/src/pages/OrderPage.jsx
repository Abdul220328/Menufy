import { useState, useEffect, useCallback } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import useLiveUpdates from "../useLiveUpdates";
import { useCurrentRestaurant } from "../RestaurantContext";

const STEPS = [
  { status: "PLACED", label: "Received" },
  { status: "CONFIRMED", label: "Confirmed" },
  { status: "PREPARING", label: "Preparing" },
  { status: "READY", label: "Ready" },
  { status: "SERVED", label: "Served" },
];

const HEADLINE = {
  PLACED: "Order received",
  CONFIRMED: "Order confirmed",
  PREPARING: "Being prepared",
  READY: "Ready to serve",
  SERVED: "Enjoy your meal",
  REJECTED: "Order declined",
};

const SUBLINE = {
  PLACED: "Waiting for the kitchen to accept it.",
  CONFIRMED: "The kitchen has accepted your order.",
  PREPARING: "Your food is being prepared.",
  READY: "A waiter will bring it to your table.",
  SERVED: "Pay at the counter whenever you're ready.",
  REJECTED: "The kitchen couldn't take this order. Please ask a member of staff.",
};

function Progress({ status }) {
  const current = STEPS.findIndex((step) => step.status === status);
  const percent = ((current + 1) / STEPS.length) * 100;

  return (
    <div
      className="mt-8"
      role="progressbar"
      aria-label="Order progress"
      aria-valuemin={1}
      aria-valuemax={STEPS.length}
      aria-valuenow={current + 1}
      aria-valuetext={STEPS[current]?.label}
    >
      <div className="relative">
        <div className="h-1.5 rounded-full bg-line" />
        <div
          className="absolute left-0 top-0 h-1.5 rounded-full bg-chilli transition-[width] duration-700 ease-out motion-reduce:transition-none"
          style={{ width: `${percent}%` }}
        />
      </div>
      <ol className="mt-3 flex text-xs">
        {STEPS.map((step, index) => (
          <li
            key={step.status}
            className={`w-1/5 text-center ${
              index <= current ? "text-ink" : "text-muted"
            } ${index === current ? "font-medium" : ""}`}
          >
            {step.label}
          </li>
        ))}
      </ol>
    </div>
  );
}

function OrderPage() {
  const restaurant = useCurrentRestaurant();
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const table = searchParams.get("table");
  const [order, setOrder] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [offline, setOffline] = useState(false);

  const load = useCallback(async () => {
    try {
      const response = await fetch(`/api/orders/${id}`);
      if (response.status === 404) {
        setNotFound(true);
        return;
      }
      if (!response.ok) throw new Error("Server error");
      setOrder(await response.json());
      setOffline(false);
    } catch {
      setOffline(true);
    }
  }, [id]);

  const finished =
    !!order && (order.status === "SERVED" || order.status === "REJECTED");

  useEffect(() => {
    load();
    if (finished) return;
    const timer = setInterval(load, 30000);
    return () => clearInterval(timer);
  }, [load, finished]);

  useLiveUpdates(finished ? null : `/topic/orders/${id}`, load);

  const menuPath = `/r/${restaurant.slug}/menu${table ? `?table=${table}` : ""}`;

  if (notFound) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-md items-center justify-center px-6 text-center text-muted">
        We couldn't find this order. Please ask a member of staff.
      </main>
    );
  }

  if (!order) {
    return <main className="min-h-dvh" />;
  }

  const placedAt = new Date(order.createdAt).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
  const rejected = order.status === "REJECTED";

  return (
    <main className="mx-auto min-h-dvh max-w-md px-6 pb-16 pt-0 motion-safe:animate-fade-up">
      <header className="sticky top-0 z-20 -mx-6 flex items-center justify-between bg-cream/90 px-6 py-4 text-sm text-muted backdrop-blur-md">
        <Link
          to={menuPath}
          className="-ml-3 rounded-full px-3 py-2 transition-colors duration-150 active:bg-line"
        >
          Order more
        </Link>
        <span>Table {order.tableNumber}</span>
      </header>

      <div className="mt-4 text-center">
        <p className="font-display text-2xl italic text-muted">Order #{order.id}</p>
        <h1 className="mt-1 font-display text-5xl leading-none">
          {HEADLINE[order.status] ?? order.status}
        </h1>
        <div className="mx-auto mt-6 h-px w-12 bg-chilli" />
        <p aria-live="polite" className="mt-6 text-base text-ink/80">
          {SUBLINE[order.status]}
        </p>
        <p className="mt-1 text-sm text-muted">Placed at {placedAt}</p>
        {offline && (
          <p className="mt-2 text-sm text-nonveg">Connection lost. Retrying…</p>
        )}
      </div>

      {!rejected && <Progress status={order.status} />}

      <ul className="mt-10 border-t border-line">
        {order.items.map((item, index) => (
          <li
            key={index}
            className="flex items-baseline justify-between gap-4 border-b border-line py-4"
          >
            <span>
              {item.quantity} × {item.dishName}
            </span>
            <span>₹{Number(item.unitPrice) * item.quantity}</span>
          </li>
        ))}
      </ul>

      <div className="mt-6 flex items-baseline justify-between">
        <span className="font-display text-2xl">Total</span>
        <span className="font-display text-3xl">₹{Number(order.total)}</span>
      </div>
      <p className="mt-2 text-sm text-muted">Pay at the counter after your meal.</p>
    </main>
  );
}

export default OrderPage;
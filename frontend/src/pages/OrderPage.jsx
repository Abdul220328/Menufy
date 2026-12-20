import { useState, useEffect } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";

const STATUS_LABEL = {
  PLACED: "Sent to the kitchen",
  CONFIRMED: "Confirmed",
  PREPARING: "Being prepared",
  READY: "Ready",
  SERVED: "Served",
  REJECTED: "Declined",
};

function OrderPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const table = searchParams.get("table");
  const [order, setOrder] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch(`/api/orders/${id}`)
      .then((response) => {
        if (!response.ok) throw new Error("Not found");
        return response.json();
      })
      .then((data) => setOrder(data))
      .catch(() => setError(true));
  }, [id]);

  const menuPath = table ? `/menu?table=${table}` : "/menu";

  if (error) {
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
        <h1 className="mt-1 font-display text-5xl leading-none">Order received</h1>
        <div className="mx-auto mt-6 h-px w-12 bg-chilli" />
        <p className="mt-6 text-lg text-chilli">
          {STATUS_LABEL[order.status] ?? order.status}
        </p>
        <p className="mt-1 text-sm text-muted">Placed at {placedAt}</p>
      </div>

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
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import usePageExit from "../usePageExit";
import { useCart } from "../CartContext";
import { useCurrentRestaurant } from "../RestaurantContext";

function CartPage() {
  const restaurant = useCurrentRestaurant();
  const [searchParams] = useSearchParams();
  const table = searchParams.get("table");
  const navigate = useNavigate();
  const { leaving, go } = usePageExit();
  const { items, addItem, removeItem, clearCart, totalPrice } = useCart();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const base = `/r/${restaurant.slug}`;
  const menuPath = `${base}/menu${table ? `?table=${table}` : ""}`;

  async function placeOrder() {
    if (submitting || !table) return;
    setSubmitting(true);
    setError("");

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          restaurantId: restaurant.id,
          tableNumber: Number(table),
          items: items.map((item) => ({ dishId: item.id, quantity: item.qty })),
        }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        let message =
          "Something went wrong. Please try again or ask a member of staff.";

        if (response.status === 409) {
          message =
            data?.message ||
            "A dish in your order just became unavailable. Please go back to the menu and review your order.";
        } else if (response.status === 404 && data?.message) {
          message = data.message;
        }

        setError(message);
        setSubmitting(false);
        return;
      }

      const order = await response.json();
      clearCart();
      navigate(`${base}/order/${order.id}?table=${table}`);
    } catch {
      setError("Can't reach the server. Check your connection and try again.");
      setSubmitting(false);
    }
  }

  return (
    <main
      className={`mx-auto min-h-dvh max-w-md px-6 pb-16 pt-0 ${
        leaving ? "motion-safe:animate-fade-out" : "motion-safe:animate-fade-up"
      }`}
    >
      <header className="sticky top-0 z-20 -mx-6 flex items-center justify-between bg-cream/90 px-6 py-4 text-sm text-muted backdrop-blur-md">
        <Link
          to={menuPath}
          onClick={(e) => {
            e.preventDefault();
            go(menuPath);
          }}
          className="-ml-3 rounded-full px-3 py-2 transition-colors duration-150 active:bg-line"
        >
          Back to menu
        </Link>
        {table && <span>Table {table}</span>}
      </header>

      <div className="mt-4 text-center">
        <p className="font-display text-2xl italic text-muted">Review</p>
        <h1 className="mt-1 font-display text-5xl leading-none">Your order</h1>
        <div className="mx-auto mt-6 h-px w-12 bg-chilli" />
      </div>

      {items.length === 0 ? (
        <p className="mt-16 text-center text-muted">
          Nothing here yet. Pick something from the menu.
        </p>
      ) : (
        <>
          <ul className="mt-10 border-t border-line">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-4 border-b border-line py-5"
              >
                <div>
                  <h3 className="text-base font-medium">{item.name}</h3>
                  <p className="mt-1 text-sm text-muted">₹{item.price} each</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center rounded-full bg-chilli text-cream">
                    <button
                      onClick={() => removeItem(item.id)}
                      aria-label={`Remove one ${item.name}`}
                      className="h-8 w-8 text-lg leading-none transition active:scale-90"
                    >
                      −
                    </button>
                    <span className="min-w-5 text-center text-sm font-medium">
                      {item.qty}
                    </span>
                    <button
                      onClick={() => addItem(item)}
                      aria-label={`Add one more ${item.name}`}
                      className="h-8 w-8 text-lg leading-none transition active:scale-90"
                    >
                      +
                    </button>
                  </div>
                  <span className="w-14 text-right">₹{item.price * item.qty}</span>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-6 flex items-baseline justify-between">
            <span className="font-display text-2xl">Total</span>
            <span className="font-display text-3xl">₹{totalPrice}</span>
          </div>
          <p className="mt-2 text-sm text-muted">
            Pay at the counter after your meal.
          </p>

          {!table && (
            <p className="mt-6 text-center text-sm text-muted">
              Scan the QR code on your table to place an order.
            </p>
          )}

          {error && (
            <p role="alert" className="mt-6 text-center text-sm text-nonveg">
              {error}
            </p>
          )}

          <button
            onClick={placeOrder}
            disabled={submitting || !table}
            className="mt-6 w-full rounded-full bg-chilli py-4 text-lg font-medium text-cream transition active:scale-[0.97] disabled:opacity-50 disabled:active:scale-100"
          >
            {submitting ? "Placing order…" : "Place order"}
          </button>
        </>
      )}
    </main>
  );
}

export default CartPage;
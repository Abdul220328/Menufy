import { Link, useSearchParams } from "react-router-dom";
import usePageExit from "../usePageExit";
import { useCart } from "../CartContext";

function CartPage() {
  const [searchParams] = useSearchParams();
  const table = searchParams.get("table");
  const { leaving, go } = usePageExit();
  const { items, addItem, removeItem, totalPrice } = useCart();
  const menuPath = table ? `/menu?table=${table}` : "/menu";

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

          <button className="mt-8 w-full rounded-full bg-chilli py-4 text-lg font-medium text-cream transition active:scale-[0.97]">
            Place order
          </button>
        </>
      )}
    </main>
  );
}

export default CartPage;
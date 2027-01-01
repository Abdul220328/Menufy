import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import usePageExit from "../usePageExit";
import { useCart } from "../CartContext";
import { useCurrentRestaurant } from "../RestaurantContext";

function VegMark({ isVeg }) {
  return (
    <span
      aria-label={isVeg ? "Vegetarian" : "Non-vegetarian"}
      className={`mt-1.5 inline-flex h-4 w-4 shrink-0 items-center justify-center border-2 ${
        isVeg ? "border-veg" : "border-nonveg"
      }`}
    >
      <span
        className={`h-2 w-2 rounded-full ${isVeg ? "bg-veg" : "bg-nonveg"}`}
      />
    </span>
  );
}

function AddControl({ dish }) {
  const { addItem, removeItem, quantityOf } = useCart();
  const qty = quantityOf(dish.id);

  if (qty === 0) {
    return (
      <button
        onClick={() => addItem(dish)}
        className="rounded-full border border-chilli bg-cream px-6 py-1.5 text-sm font-medium text-chilli transition active:scale-95"
      >
        Add
      </button>
    );
  }

  return (
    <div className="flex items-center rounded-full bg-chilli text-cream">
      <button
        onClick={() => removeItem(dish.id)}
        aria-label={`Remove one ${dish.name}`}
        className="h-8 w-8 text-lg leading-none transition active:scale-90"
      >
        −
      </button>
      <span className="min-w-5 text-center text-sm font-medium">{qty}</span>
      <button
        onClick={() => addItem(dish)}
        aria-label={`Add one more ${dish.name}`}
        className="h-8 w-8 text-lg leading-none transition active:scale-90"
      >
        +
      </button>
    </div>
  );
}

function DishRow({ dish }) {
  const available = dish.isAvailable;

  return (
    <li
      className={`flex gap-3 border-b border-line py-5 ${
        available ? "" : "opacity-50"
      }`}
    >
      <VegMark isVeg={dish.isVeg} />
      <div className="flex-1">
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="text-base font-medium">{dish.name}</h3>
          <span className={available ? "" : "line-through"}>
            ₹{Number(dish.price)}
          </span>
        </div>
        {dish.description && (
          <p className="mt-1 text-sm leading-relaxed text-muted">
            {dish.description}
          </p>
        )}
        <p className="mt-2 text-xs text-muted">
          {available ? `${dish.prepTime} min` : "Unavailable right now"}
        </p>
      </div>

      {(dish.imageUrl || available) && (
        <div className="flex w-24 shrink-0 flex-col items-center">
          {dish.imageUrl && (
            <div className="h-20 w-20 overflow-hidden rounded-2xl bg-line">
              <img
                src={dish.imageUrl}
                alt={dish.name}
                loading="lazy"
                className={`h-full w-full object-cover ${
                  available ? "" : "grayscale"
                }`}
              />
            </div>
          )}
          {available && (
            <div className={dish.imageUrl ? "relative -mt-4" : ""}>
              <AddControl dish={dish} />
            </div>
          )}
        </div>
      )}
    </li>
  );
}

function MenuPage() {
  const restaurant = useCurrentRestaurant();
  const [menu, setMenu] = useState([]);
  const [query, setQuery] = useState("");
  const [searchParams] = useSearchParams();
  const table = searchParams.get("table");
  const { leaving, go } = usePageExit();
  const { totalItems, totalPrice } = useCart();

  const tableSuffix = table ? `?table=${table}` : "";
  const base = `/r/${restaurant.slug}`;
  const backPath = `${base}${tableSuffix}`;
  const cartPath = `${base}/cart${tableSuffix}`;

  useEffect(() => {
    let active = true;

    function load() {
      fetch(`/api/menu?restaurantId=${restaurant.id}`)
        .then((response) => response.json())
        .then((data) => {
          if (active) setMenu(data);
        })
        .catch(() => {});
    }

    load();
    const timer = setInterval(load, 15000);

    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [restaurant.id]);

  const q = query.trim().toLowerCase();

  const visibleMenu = menu
    .map((category) => {
      const categoryMatches = category.name.toLowerCase().includes(q);
      return {
        ...category,
        dishes: category.dishes.filter(
          (dish) =>
            q === "" ||
            categoryMatches ||
            dish.name.toLowerCase().includes(q) ||
            (dish.description || "").toLowerCase().includes(q)
        ),
      };
    })
    .filter((category) => category.dishes.length > 0);

  const pageMotion = leaving
    ? "motion-safe:animate-fade-out"
    : "motion-safe:animate-fade-up";

  return (
    <>
      <main className={`mx-auto min-h-dvh max-w-md px-6 pb-32 pt-0 ${pageMotion}`}>
        <header className="sticky top-0 z-20 -mx-6 flex items-center justify-between bg-cream/90 px-6 py-4 text-sm text-muted backdrop-blur-md">
          <Link
            to={backPath}
            onClick={(e) => {
              e.preventDefault();
              go(backPath);
            }}
            className="-ml-3 rounded-full px-3 py-2 transition-colors duration-150 active:bg-line"
          >
            Back
          </Link>
          {table && <span>Table {table}</span>}
        </header>

        <div className="mt-4 text-center">
          <p className="font-display text-2xl italic text-muted">The menu</p>
          <h1 className="mt-1 font-display text-5xl leading-none">
            {restaurant.name}
          </h1>
          <div className="mx-auto mt-6 h-px w-12 bg-chilli" />
        </div>

        <div className="relative mt-8">
          <input
            type="text"
            inputMode="search"
            enterKeyHint="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search the menu"
            aria-label="Search the menu"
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

        {q && visibleMenu.length === 0 && (
          <p className="mt-16 text-center text-muted">
            Nothing matches “{query}”.
          </p>
        )}

        {visibleMenu.map((category) => (
          <section key={category.id} className="mt-12">
            <h2 className="font-display text-3xl">{category.name}</h2>
            <ul className="mt-3 border-t border-line">
              {category.dishes.map((dish) => (
                <DishRow key={dish.id} dish={dish} />
              ))}
            </ul>
          </section>
        ))}
      </main>

      {totalItems > 0 && (
        <div
          className={`fixed inset-x-0 bottom-0 z-10 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] ${pageMotion}`}
        >
          <Link
            to={cartPath}
            onClick={(e) => {
              e.preventDefault();
              go(cartPath);
            }}
            className="mx-auto flex max-w-md items-center justify-between rounded-full bg-ink px-6 py-4 text-cream transition active:scale-[0.98]"
          >
            <span className="text-sm">
              {totalItems} {totalItems === 1 ? "item" : "items"} · ₹{totalPrice}
            </span>
            <span className="font-medium">View order</span>
          </Link>
        </div>
      )}
    </>
  );
}

export default MenuPage;
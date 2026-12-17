import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import usePageExit from "../usePageExit";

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
    </li>
  );
}

function MenuPage() {
  const [menu, setMenu] = useState([]);
  const [searchParams] = useSearchParams();
  const table = searchParams.get("table");
  const { leaving, go } = usePageExit();
  const backPath = table ? `/?table=${table}` : "/";

  useEffect(() => {
    fetch("/api/menu?restaurantId=1")
      .then((response) => response.json())
      .then((data) => setMenu(data));
  }, []);

  return (
    <main
      className={`mx-auto min-h-dvh max-w-md px-6 pb-16 pt-6 ${
        leaving ? "motion-safe:animate-fade-out" : "motion-safe:animate-fade-up"
      }`}
    >
      <header className="flex items-center justify-between text-sm text-muted">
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

      <div className="mt-8 text-center">
        <p className="font-display text-2xl italic text-muted">The menu</p>
        <h1 className="mt-1 font-display text-5xl leading-none">The Glass Box</h1>
        <div className="mx-auto mt-6 h-px w-12 bg-chilli" />
      </div>

      {menu.map((category) => (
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
  );
}

export default MenuPage;
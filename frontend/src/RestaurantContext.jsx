import { createContext, useContext, useEffect, useState } from "react";
import { Outlet, useParams } from "react-router-dom";
import { useCart } from "./CartContext";

const RestaurantContext = createContext(null);

export function useCurrentRestaurant() {
  return useContext(RestaurantContext);
}

export function RestaurantLayout() {
  const { slug } = useParams();
  const { claimCart } = useCart();
  const [result, setResult] = useState(null);

  useEffect(() => {
    let active = true;

    fetch(`/api/restaurants/by-slug/${encodeURIComponent(slug)}`)
      .then(async (response) => {
        if (response.status === 404) return { slug, status: "notfound" };
        if (!response.ok) throw new Error("Bad response");
        return { slug, status: "ok", restaurant: await response.json() };
      })
      .catch(() => ({ slug, status: "error" }))
      .then((outcome) => {
        if (active) setResult(outcome);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  const current = result?.slug === slug ? result : null;
  const restaurantId = current?.status === "ok" ? current.restaurant.id : null;

  useEffect(() => {
    if (restaurantId !== null) claimCart(restaurantId);
  }, [restaurantId, claimCart]);

  if (!current) {
    return <main className="min-h-dvh" />;
  }

  if (current.status === "notfound") {
    return (
      <main className="mx-auto flex min-h-dvh max-w-md items-center justify-center px-6 text-center text-muted">
        We couldn't find this restaurant. Please check the QR code or ask a
        member of staff.
      </main>
    );
  }

  if (current.status === "error") {
    return (
      <main className="mx-auto flex min-h-dvh max-w-md items-center justify-center px-6 text-center text-muted">
        We couldn't load this page. Please check your connection and try again.
      </main>
    );
  }

  return (
    <RestaurantContext.Provider value={current.restaurant}>
      <Outlet />
    </RestaurantContext.Provider>
  );
}
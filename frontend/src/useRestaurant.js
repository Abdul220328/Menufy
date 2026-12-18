import { useState, useEffect } from "react";

export default function useRestaurant(id) {
  const [restaurant, setRestaurant] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch(`/api/restaurants/${id}`)
      .then((response) => {
        if (!response.ok) throw new Error("Not found");
        return response.json();
      })
      .then((data) => setRestaurant(data))
      .catch(() => setError(true));
  }, [id]);

  return { restaurant, error };
}
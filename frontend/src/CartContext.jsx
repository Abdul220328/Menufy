import { createContext, useCallback, useContext, useState } from "react";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cart, setCart] = useState({ ownerId: null, items: [] });
  const items = cart.items;

  const claimCart = useCallback((restaurantId) => {
    setCart((current) =>
      current.ownerId === restaurantId
        ? current
        : { ownerId: restaurantId, items: [] }
    );
  }, []);

  function addItem(dish) {
    setCart((current) => {
      const existing = current.items.find((item) => item.id === dish.id);
      const next = existing
        ? current.items.map((item) =>
            item.id === dish.id ? { ...item, qty: item.qty + 1 } : item
          )
        : [
            ...current.items,
            { id: dish.id, name: dish.name, price: Number(dish.price), qty: 1 },
          ];
      return { ...current, items: next };
    });
  }

  function removeItem(id) {
    setCart((current) => ({
      ...current,
      items: current.items
        .map((item) => (item.id === id ? { ...item, qty: item.qty - 1 } : item))
        .filter((item) => item.qty > 0),
    }));
  }

  function clearCart() {
    setCart((current) => ({ ...current, items: [] }));
  }

  function quantityOf(id) {
    const found = items.find((item) => item.id === id);
    return found ? found.qty : 0;
  }

  const totalItems = items.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = items.reduce((sum, item) => sum + item.price * item.qty, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        quantityOf,
        clearCart,
        claimCart,
        totalItems,
        totalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
import { Routes, Route } from "react-router-dom";
import Landing from "./pages/Landing";
import MenuPage from "./pages/MenuPage";
import CartPage from "./pages/CartPage";
import OrderPage from "./pages/OrderPage";
import KitchenPage from "./pages/KitchenPage";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/menu" element={<MenuPage />} />
      <Route path="/cart" element={<CartPage />} />
      <Route path="/order/:id" element={<OrderPage />} />
      <Route path="/kitchen" element={<KitchenPage />} />
    </Routes>
  );
}

export default App;
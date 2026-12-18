import { Routes, Route } from "react-router-dom";
import Landing from "./pages/Landing";
import MenuPage from "./pages/MenuPage";
import CartPage from "./pages/CartPage";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/menu" element={<MenuPage />} />
      <Route path="/cart" element={<CartPage />} />
    </Routes>
  );
}

export default App;
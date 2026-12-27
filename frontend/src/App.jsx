import { Routes, Route } from "react-router-dom";
import Landing from "./pages/Landing";
import MenuPage from "./pages/MenuPage";
import CartPage from "./pages/CartPage";
import OrderPage from "./pages/OrderPage";
import KitchenPage from "./pages/KitchenPage";
import LoginPage from "./pages/LoginPage";
import RequireStaff from "./RequireStaff";
import QrPage from "./pages/QrPage";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/menu" element={<MenuPage />} />
      <Route path="/cart" element={<CartPage />} />
      <Route path="/order/:id" element={<OrderPage />} />
      <Route path="/staff/login" element={<LoginPage />} />
      <Route
        path="/kitchen"
        element={
          <RequireStaff>
            <KitchenPage />
          </RequireStaff>
        }
      />
       <Route
        path="/staff/qr"
        element={
          <RequireStaff role="ADMIN">
            <QrPage />
          </RequireStaff>
        }
      />
    </Routes>
  );
}

export default App;
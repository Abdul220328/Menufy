import { Routes, Route } from "react-router-dom";
import Landing from "./pages/Landing";
import MenuPage from "./pages/MenuPage";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/menu" element={<MenuPage />} />
    </Routes>
  );
}

export default App;
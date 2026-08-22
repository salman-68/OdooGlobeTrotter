import { BrowserRouter, Routes, Route } from "react-router-dom";
import RegisterPage from "./pages/RegisterPage";
import LoginPage from "./pages/LoginPage";
import ClearTrip from "./pages/ClearTrip";
import Itenarary from "./pages/Itenarary";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<RegisterPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/clearTrip" element={<ClearTrip />} />
        <Route path="/Itenarary" element={<Itenarary />} /> 
      </Routes>
    </BrowserRouter>
  );
}

export default App;
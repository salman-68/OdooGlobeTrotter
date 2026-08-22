import { BrowserRouter, Routes, Route } from "react-router-dom";
import RegisterPage from "./pages/RegisterPage";
import LoginPage from "./pages/LoginPage";
import ClearTrip from "./pages/ClearTrip";
import Itenarary from "./pages/Itenarary";
import Profilepage from "./pages/profilepage";
import CityActivitySearchPage from "./pages/CityActivitySearch";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<RegisterPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/dashboard" element={<ClearTrip />} />
        <Route path="/clearTrip" element={<ClearTrip />} />
        <Route path="/trips/new" element={<ClearTrip />} />
        <Route path="/trips/:tripId" element={<Itenarary />} />
        <Route path="/Itenarary" element={<Itenarary />} />
        <Route path="/profile" element={<Profilepage />} />
        <Route path="/profile/edit" element={<Profilepage />} />
        <Route path="/activities" element={<CityActivitySearchPage />} />
        <Route path="/city-activity-search" element={<CityActivitySearchPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
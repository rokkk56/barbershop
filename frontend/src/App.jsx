import { BrowserRouter, Routes, Route } from "react-router-dom";

import "./App.css";

import Navbar from "./components/Navbar";
import Domov from "./pages/Domov";
import Storitve from "./pages/Storitve";
import Ekipa from "./pages/Ekipa";
import Rezervacija from "./pages/Rezervacija";
import Mnenja from "./pages/Mnenja";
import Registracija from "./pages/Registracija";
import Prijava from "./pages/Prijava";
import Profil from "./pages/Profil";
import NadzornaPlosca from "./pages/NadzornaPlosca";
import ZascitenaPot from "./components/ZascitenaPot";

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        <Route path="/" element={<Domov />} />
        <Route path="/storitve" element={<Storitve />} />
        <Route path="/ekipa" element={<Ekipa />} />
        <Route path="/rezervacija" element={<Rezervacija />} />
        <Route path="/mnenja" element={<Mnenja />} />
        <Route path="/registracija" element={<Registracija />} />
        <Route path="/prijava" element={<Prijava />} />
        <Route path="/profil" element={<Profil />} />
        <Route
          path="/nadzorna-plosca"
          element={
            <ZascitenaPot dovoljeneVloge={["barber", "administrator"]}>
              <NadzornaPlosca />
            </ZascitenaPot>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
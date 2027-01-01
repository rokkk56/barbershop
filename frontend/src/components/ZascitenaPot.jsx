import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { preveriPrijavo } from "../services/uporabniki";

function ZascitenaPot({ dovoljeneVloge, children }) {
  const [uporabnik, setUporabnik] = useState(null);
  const [preverjeno, setPreverjeno] = useState(false);

  useEffect(() => {
    preveriPrijavo()
      .then(setUporabnik)
      .finally(() => setPreverjeno(true));
  }, []);

  if (!preverjeno) {
    return <p>Nalaganje...</p>;
  }

  if (!uporabnik) {
    return <Navigate to="/prijava" replace />;
  }

  if (!dovoljeneVloge.includes(uporabnik.vloga)) {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default ZascitenaPot;
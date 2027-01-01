import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { preveriPrijavo, odjaviUporabnika } from "../services/uporabniki";

function Navbar() {
  const [uporabnik, setUporabnik] = useState(null);
  const [preverjeno, setPreverjeno] = useState(false);

  useEffect(() => {
    preveriPrijavo()
      .then(setUporabnik)
      .finally(() => setPreverjeno(true));
  }, []);

  async function odjava() {
    try {
      await odjaviUporabnika();
      setUporabnik(null);
      window.location.href = "/";
    } catch (error) {
      console.error(error);
    }
  }

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
      <div className="container">
        <NavLink className="navbar-brand" to="/">
          BARBERSHOP
        </NavLink>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#glavnaNavigacija"
          aria-controls="glavnaNavigacija"
          aria-expanded="false"
          aria-label="Odpri navigacijo"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="glavnaNavigacija">
          <ul className="navbar-nav ms-auto">

            <li className="nav-item">
              <NavLink className="nav-link" to="/">Domov</NavLink>
            </li>

            <li className="nav-item">
              <NavLink className="nav-link" to="/storitve">Storitve</NavLink>
            </li>

            <li className="nav-item">
              <NavLink className="nav-link" to="/ekipa">Naša ekipa</NavLink>
            </li>

            <li className="nav-item">
              <NavLink className="nav-link" to="/mnenja">Mnenja</NavLink>
            </li>

            {preverjeno && (
              <>
                {(!uporabnik || uporabnik.vloga === "stranka" ||
                  uporabnik.vloga === "administrator") && (
                  <li className="nav-item">
                    <NavLink className="nav-link" to="/rezervacija">
                      Rezervacija
                    </NavLink>
                  </li>
                )}

                {uporabnik ? (
                  <>
                    {(uporabnik.vloga === "barber" ||
                      uporabnik.vloga === "administrator") && (
                      <li className="nav-item">
                        <NavLink className="nav-link" to="/nadzorna-plosca">
                          Nadzorna plošča
                        </NavLink>
                      </li>
                    )}
                    <li className="nav-item">
                      <NavLink className="nav-link" to="/profil">
                        Moj profil
                      </NavLink>
                    </li>

                    <li className="nav-item">
                      <button className="nav-link btn" onClick={odjava}>
                        Odjava
                      </button>
                    </li>
                  </>
                ) : (
                  <li className="nav-item">
                    <NavLink className="nav-link" to="/prijava">
                      Prijava
                    </NavLink>
                  </li>
                )}
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
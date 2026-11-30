import { useState } from "react";
import { Link } from "react-router-dom";
import { prijaviUporabnika } from "../services/uporabniki";

function Prijava() {
  const [podatki, setPodatki] = useState({
    email: "",
    geslo: "",
  });

  const [napaka, setNapaka] = useState("");
  const [sporocilo, setSporocilo] = useState("");

  function spremeniPodatek(e) {
    setPodatki({
      ...podatki,
      [e.target.name]: e.target.value,
    });
  }

  async function oddajObrazec(e) {
    e.preventDefault();
    setNapaka("");
    setSporocilo("");

    try {
      await prijaviUporabnika(podatki);
      window.location.href = "/";
    } catch (error) {
      setNapaka(error.message);
    }
  }

  return (
    <main className="prijava">
      <h1>Prijava</h1>

      <form onSubmit={oddajObrazec}>
        <label>E-pošta</label>
        <input
          type="email"
          name="email"
          value={podatki.email}
          onChange={spremeniPodatek}
          required
        />

        <label>Geslo</label>
        <input
          type="password"
          name="geslo"
          value={podatki.geslo}
          onChange={spremeniPodatek}
          required
        />

        <button type="submit">Prijava</button>

        {napaka && <p className="sporocilo-napaka">{napaka}</p>}
        {sporocilo && <p className="sporocilo-uspeh">{sporocilo}</p>}
      </form>

      <p>
        Še nimate računa? <Link to="/registracija">Ustvarite ga</Link>
      </p>
    </main>
  );
}

export default Prijava;

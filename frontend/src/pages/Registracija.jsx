
import { useState } from "react";
import { registrirajUporabnika } from "../services/uporabniki";

function Registracija() {
  const [podatki, setPodatki] = useState({
    ime: "",
    priimek: "",
    email: "",
    telefon: "",
    geslo: "",
  });

  const [sporocilo, setSporocilo] = useState("");
  const [napaka, setNapaka] = useState("");

  function spremeniPodatek(e) {
    setPodatki({
      ...podatki,
      [e.target.name]: e.target.value,
    });
  }

  async function oddajObrazec(e) {
    e.preventDefault();
    setSporocilo("");
    setNapaka("");

    try {
      const rezultat = await registrirajUporabnika(podatki);
      setSporocilo(rezultat.sporocilo);

      setPodatki({
        ime: "",
        priimek: "",
        email: "",
        telefon: "",
        geslo: "",
      });
    } catch (error) {
      setNapaka(error.message);
    }
  }

  return (
    <main className="registracija">
      <h1>Ustvari račun</h1>

      <form onSubmit={oddajObrazec}>
        <label>Ime</label>
        <input
          type="text"
          name="ime"
          value={podatki.ime}
          onChange={spremeniPodatek}
          required
        />

        <label>Priimek</label>
        <input
          type="text"
          name="priimek"
          value={podatki.priimek}
          onChange={spremeniPodatek}
          required
        />

        <label>E-pošta</label>
        <input
          type="email"
          name="email"
          value={podatki.email}
          onChange={spremeniPodatek}
          required
        />

        <label>Telefon</label>
        <input
          type="tel"
          name="telefon"
          value={podatki.telefon}
          onChange={spremeniPodatek}
          required
        />

        <label>Geslo</label>
        <input
          type="password"
          name="geslo"
          value={podatki.geslo}
          onChange={spremeniPodatek}
          minLength="8"
          required
        />

        <button type="submit">Registracija</button>

        {napaka && <p className="sporocilo-napaka">{napaka}</p>}
        {sporocilo && <p className="sporocilo-uspeh">{sporocilo}</p>}
      </form>
    </main>
  );
}

export default Registracija;

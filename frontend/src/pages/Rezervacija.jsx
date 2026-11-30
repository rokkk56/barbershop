import { useEffect, useState } from "react";
import { pridobiRezervacije, pridobiMoznostiRezervacije, pridobiProsteTermine, dodajRezervacijo, } from "../services/rezervacije";

function Rezervacija() {
  const [rezervacije, setRezervacije] = useState([]);
  const [moznosti, setMoznosti] = useState({
    brivci: [],
    storitve: [],
  });
  const [termini, setTermini] = useState([]);

  const [obrazec, setObrazec] = useState({
    id_barber: "",
    datum: "",
    id_storitev: "",
    zacetek: "",
  });

  const [sporocilo, setSporocilo] = useState("");
  const [napaka, setNapaka] = useState("");

  useEffect(() => {
    async function naloziPodatke() {
      try {
        const podatki = await pridobiMoznostiRezervacije();
        const seznam = await pridobiRezervacije();

        setMoznosti(podatki);
        setRezervacije(seznam);
      } catch {
        setNapaka("Napaka pri nalaganju podatkov.");
      }
    }

    naloziPodatke();
  }, []);

  useEffect(() => {
    async function naloziTermine() {
      if (!obrazec.id_barber || !obrazec.datum) {
        setTermini([]);
        return;
      }

      try {
        const prosti = await pridobiProsteTermine(
          obrazec.id_barber,
          obrazec.datum
        );

        setTermini(prosti);
      } catch (error) {
        setNapaka(error.message);
      }
    }

    naloziTermine();
  }, [obrazec.id_barber, obrazec.datum]);

  function spremeniPolje(e) {
    setObrazec({
      ...obrazec,
      [e.target.name]: e.target.value,
    });

    setNapaka("");
    setSporocilo("");
  }

  async function oddajObrazec(e) {
    e.preventDefault();

    try {
      const rezultat = await dodajRezervacijo(obrazec);
      setSporocilo(rezultat.sporocilo);
      setNapaka("");

      setObrazec({
        ...obrazec,
        zacetek: "",
      });

      const prosti = await pridobiProsteTermine(
        obrazec.id_barber,
        obrazec.datum
      );

      setTermini(prosti);
      setRezervacije(await pridobiRezervacije());
    } catch (error) {
      setNapaka(error.message);
    }
  }

  return (
    <main className="rezervacije">
      <h1>Rezervacija termina</h1>

      <form className="rezervacija-forma" onSubmit={oddajObrazec}>
        <label>Izberi barberja</label>
        <select
          name="id_barber"
          value={obrazec.id_barber}
          onChange={spremeniPolje}
          required
        >
          <option value="">Izberi barberja</option>
          {moznosti.brivci.map((b) => (
            <option key={b.id_barber} value={b.id_barber}>
              {b.ime} {b.priimek}
            </option>
          ))}
        </select>

        <label>Izberi datum</label>
        <input
          type="date"
          name="datum"
          value={obrazec.datum}
          onChange={spremeniPolje}
          min={new Date().toLocaleDateString("en-CA")}
          disabled={!obrazec.id_barber}
          required
        />

        <label>Izberi storitev</label>
        <select
          name="id_storitev"
          value={obrazec.id_storitev}
          onChange={spremeniPolje}
          required
        >
          <option value="">Izberi storitev</option>
          {moznosti.storitve.map((s) => (
            <option key={s.id_storitev} value={s.id_storitev}>
              {s.naziv} ({s.cena} €)
            </option>
          ))}
        </select>

        <label>Izberi uro</label>
        <select
          name="zacetek"
          value={obrazec.zacetek}
          onChange={spremeniPolje}
          disabled={!obrazec.datum || termini.length === 0}
          required
        >
          <option value="">Izberi uro</option>
          {termini.map((ura) => (
            <option key={ura} value={ura}>
              {ura}
            </option>
          ))}
        </select>

        {napaka && <p className="sporocilo-napaka">{napaka}</p>}
        {sporocilo && <p className="sporocilo-uspeh">{sporocilo}</p>}

        <button type="submit">Potrdi rezervacijo</button>
      </form>

      <h2>Obstoječe rezervacije</h2>

      <div className="seznam-rezervacij">
        {rezervacije.map((r) => (
          <article className="rezervacija-kartica" key={r.id_rezervacija}>
            <h3>{r.ime} {r.priimek}</h3>
             <p>Barber: {r.ime_barber} {r.priimek_barber}</p>
            <p>{r.storitev}</p>
            <p>{r.datum}</p>
            <p>
              {String(r.zacetek).slice(0, 5)} -{" "}
              {String(r.konec).slice(0, 5)}
            </p>
          </article>
        ))}
      </div>
    </main>
  );
}

export default Rezervacija;
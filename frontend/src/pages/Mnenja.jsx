import { useEffect, useState } from "react";
import { pridobiKomentarje, dodajKomentar, } from "../services/komentarji";
import { pridobiMoznostiRezervacije } from "../services/rezervacije";

function Mnenja() {
  const [komentarji, setKomentarji] = useState([]);
  const [brivci, setBrivci] = useState([]);
  const [obrazec, setObrazec] = useState({
    id_barber: "",
    ocena: "5",
    besedilo: "",
  });

  const [sporocilo, setSporocilo] = useState("");
  const [napaka, setNapaka] = useState("");

  async function naloziPodatke() {
    const [mnenja, moznosti] = await Promise.all([
      pridobiKomentarje(),
      pridobiMoznostiRezervacije(),
    ]);

    setKomentarji(mnenja);
    setBrivci(moznosti.brivci);
  }

  useEffect(() => {
    async function nalozi() {
      try {
        await naloziPodatke();
      } catch {
        setNapaka("Napaka pri nalaganju podatkov.");
      }
    }

    nalozi();
  }, []);

  function spremeniPolje(e) {
    setObrazec({
      ...obrazec,
      [e.target.name]: e.target.value,
    });

    setNapaka("");
    setSporocilo("");
  }

  async function oddajMnenje(e) {
    e.preventDefault();

    try {
      const rezultat = await dodajKomentar(obrazec);

      setSporocilo(rezultat.sporocilo);
      setNapaka("");

      setObrazec({
        id_barber: "",
        ocena: "5",
        besedilo: "",
      });

      await naloziPodatke();
    } catch (error) {
      setNapaka(error.message);
      setSporocilo("");
    }
  }

  return (
    <main className="mnenja">
      <h1>Mnenja strank</h1>

      <form className="mnenje-forma" onSubmit={oddajMnenje}>
        <h2>Oddaj svoje mnenje</h2>

        <label>Izberi barberja</label>
        <select
          name="id_barber"
          value={obrazec.id_barber}
          onChange={spremeniPolje}
          required
        >
          <option value="">Izberi barberja</option>
          {brivci.map((b) => (
            <option key={b.id_barber} value={b.id_barber}>
              {b.ime} {b.priimek}
            </option>
          ))}
        </select>

        <label>Ocena</label>
        <select
          name="ocena"
          value={obrazec.ocena}
          onChange={spremeniPolje}
          required
        >
          <option value="5">5 zvezdic</option>
          <option value="4">4 zvezdice</option>
          <option value="3">3 zvezdice</option>
          <option value="2">2 zvezdici</option>
          <option value="1">1 zvezdica</option>
        </select>

        <label>Tvoje mnenje</label>
        <textarea
          name="besedilo"
          value={obrazec.besedilo}
          onChange={spremeniPolje}
          placeholder="Napiši svoje mnenje ..."
          required
        />

        {napaka && <p className="sporocilo-napaka">{napaka}</p>}
        {sporocilo && <p className="sporocilo-uspeh">{sporocilo}</p>}

        <button type="submit">Oddaj mnenje</button>
      </form>

      <h2> Mnenja naših strank </h2>

      <div className="seznam-mnenj">
        {komentarji.map((k) => (
          <article className="mnenje-kartica" key={k.id_komentar}>
            <h3>{k.ime} {k.priimek}</h3>

            <p className="zvezdice">
              {"★".repeat(Number(k.ocena))}
              {"☆".repeat(5 - Number(k.ocena))}
            </p>

            <p>{k.besedilo}</p>
            <p>Barber: {k.ime_barber} {k.priimek_barber}</p>
            <small>{k.datum}</small>
          </article>
        ))}
      </div>
    </main>
  );
}

export default Mnenja;
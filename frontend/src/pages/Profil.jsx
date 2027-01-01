import { useEffect, useState } from "react";
import { pridobiProfil } from "../services/uporabniki";
import {
  pridobiMojeRezervacije,
  prekliciRezervacijo,
  pridobiProsteTermine,
  urediRezervacijo,
} from "../services/rezervacije";

function Profil() {
  const [uporabnik, setUporabnik] = useState(null);
  const [rezervacije, setRezervacije] = useState([]);
  const [napaka, setNapaka] = useState("");
  const [sporocilo, setSporocilo] = useState("");

  const [urejanjeId, setUrejanjeId] = useState(null);
  const [datumUrejanja, setDatumUrejanja] = useState("");
  const [uraUrejanja, setUraUrejanja] = useState("");
  const [terminiUrejanja, setTerminiUrejanja] = useState([]);

  useEffect(() => {
    async function naloziPodatke() {
      try {
        const podatki = await pridobiProfil();

        setUporabnik(podatki);

        if (podatki.vloga === "stranka") {
          const mojeRezervacije = await pridobiMojeRezervacije();
          setRezervacije(mojeRezervacije);
        }
      } catch (error) {
        setNapaka(error.message);
      }
    }

    naloziPodatke();
  }, []);

  async function preklic(id_rezervacija) {
    if (!window.confirm("Ali res želiš preklicati to rezervacijo?")) return;

    try {
      await prekliciRezervacijo(id_rezervacija);
      setRezervacije(await pridobiMojeRezervacije());
      setSporocilo("Rezervacija je bila preklicana.");
      setNapaka("");
    } catch (error) {
      setNapaka(error.message);
    }
  }

  async function zacniUrejanje(r) {
    try {
      setNapaka("");
      setSporocilo("");

      const datum = String(r.datum).slice(0, 10);
      const ura = String(r.zacetek).slice(0, 5);
      const prosti = await pridobiProsteTermine(r.id_barber, datum);

      setTerminiUrejanja([...new Set([...prosti, ura])].sort());
      setDatumUrejanja(datum);
      setUraUrejanja(ura);
      setUrejanjeId(r.id_rezervacija);
    } catch (error) {
      setNapaka(error.message);
    }
  }

  async function spremeniDatum(datum) {
    setDatumUrejanja(datum);
    setUraUrejanja("");
    setTerminiUrejanja([]);

    if (!datum) return;

    const rezervacija = rezervacije.find(
      (r) => r.id_rezervacija === urejanjeId
    );

    if (!rezervacija) return;

    try {
      const prosti = await pridobiProsteTermine(rezervacija.id_barber, datum);
      setTerminiUrejanja(prosti);
    } catch (error) {
      setNapaka(error.message);
    }
  }

  async function shraniSpremembe() {
    try {
      await urediRezervacijo({
        id_rezervacija: urejanjeId,
        datum: datumUrejanja,
        zacetek: uraUrejanja,
      });

      setRezervacije(await pridobiMojeRezervacije());
      setUrejanjeId(null);
      setTerminiUrejanja([]);
      setSporocilo("Rezervacija je bila uspešno posodobljena.");
      setNapaka("");
    } catch (error) {
      setNapaka(error.message);
    }
  }

  if (napaka && !uporabnik) {
    return <p className="sporocilo-napaka">{napaka}</p>;
  }

  if (!uporabnik) {
    return <p>Nalaganje profila...</p>;
  }

  const danes = new Date().toLocaleDateString("en-CA");

  const prihajajoce = rezervacije.filter(
    (r) => String(r.datum).slice(0, 10) >= danes
  );

  return (
    <main className="profil container">
      <h1 className="text-center mb-5">Moj profil</h1>

      <section className="profil-podatki card p-4 mb-5">
        <h2 className="mb-3">Osebni podatki</h2>

        <p>Ime: {uporabnik.ime}</p>
        <p>Priimek: {uporabnik.priimek}</p>
        <p>E-pošta: {uporabnik.email}</p>
        <p>Telefon: {uporabnik.telefon || "Ni vnesen"}</p>
      </section>

      {uporabnik.vloga === "stranka" && (
        <section className="profil-rezervacije">
          <h2 className="text-center mb-4">Moje prihajajoče rezervacije</h2>

          {napaka && <p className="sporocilo-napaka">{napaka}</p>}
          {sporocilo && <p className="sporocilo-uspeh">{sporocilo}</p>}

          {prihajajoce.length === 0 ? (
            <p className="text-center">Nimaš prihajajočih rezervacij.</p>
          ) : (
            <div className="row g-4">
              {prihajajoce.map((r) => (
                <div className="col-12 col-md-6 col-lg-4" key={r.id_rezervacija}>
                  <article className="rezervacija-kartica card h-100 p-4">
                    <h3>{r.storitev}</h3>

                    <p>Barber: {r.ime_barber} {r.priimek_barber}</p>
                    <p>Datum: {String(r.datum).slice(0, 10)}</p>
                    <p>
                      Ura: {String(r.zacetek).slice(0, 5)} -{" "}
                      {String(r.konec).slice(0, 5)}
                    </p>
                    <p>Cena: {r.cena} €</p>

                    {urejanjeId === r.id_rezervacija ? (
                      <div className="urejanje-rezervacije">
                        <label className="form-label">Nov datum</label>

                        <input
                          className="form-control mb-3"
                          type="date"
                          value={datumUrejanja}
                          min={danes}
                          onChange={(e) => spremeniDatum(e.target.value)}
                        />

                        <label className="form-label">Nova ura</label>

                        <select
                          className="form-select mb-3"
                          value={uraUrejanja}
                          onChange={(e) => setUraUrejanja(e.target.value)}
                          disabled={!datumUrejanja || terminiUrejanja.length === 0}
                        >
                          <option value="">Izberi uro</option>
                          {terminiUrejanja.map((ura) => (
                            <option key={ura} value={ura}>{ura}</option>
                          ))}
                        </select>

                        {datumUrejanja && terminiUrejanja.length === 0 && (
                          <p>Za izbrani datum ni prostih terminov.</p>
                        )}

                        <button
                          type="button"
                          className="btn btn-warning w-100 mb-2"
                          onClick={shraniSpremembe}
                          disabled={!uraUrejanja}
                        >
                          Shrani spremembe
                        </button>

                        <button
                          type="button"
                          className="btn btn-secondary w-100"
                          onClick={() => setUrejanjeId(null)}
                        >
                          Prekliči urejanje
                        </button>
                      </div>
                    ) : (
                      <div className="d-flex flex-wrap gap-2 mt-auto">
                        <button
                          type="button"
                          className="btn btn-warning flex-fill"
                          onClick={() => zacniUrejanje(r)}
                        >
                          Uredi
                        </button>

                        <button
                          type="button"
                          className="btn btn-outline-danger flex-fill"
                          onClick={() => preklic(r.id_rezervacija)}
                        >
                          Prekliči
                        </button>
                      </div>
                    )}
                  </article>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </main>
  );
}

export default Profil;
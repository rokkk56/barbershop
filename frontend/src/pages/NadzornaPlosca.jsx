import { useEffect, useState } from "react";
import { pridobiRezervacijeNadzornePlosce } from "../services/rezervacije";
import { preveriPrijavo } from "../services/uporabniki";

function NadzornaPlosca() {
  const [rezervacije, setRezervacije] = useState([]);
  const [uporabnik, setUporabnik] = useState(null);
  const [napaka, setNapaka] = useState("");

  useEffect(() => {
    async function naloziPodatke() {
      try {
        const prijavljen = await preveriPrijavo();
        setUporabnik(prijavljen);

        const podatki = await pridobiRezervacijeNadzornePlosce();
        setRezervacije(podatki);
      } catch (error) {
        setNapaka(error.message);
      }
    }

    naloziPodatke();
  }, []);

  return (
    <main className="rezervacije">
      <h1>Nadzorna plošča</h1>

      {uporabnik && (
        <h2>
          {uporabnik.vloga === "administrator"
            ? "Vse rezervacije"
            : "Moje rezervacije"}
        </h2>
      )}

      {napaka && <p className="sporocilo-napaka">{napaka}</p>}

      <div className="seznam-rezervacij">
        {rezervacije.map((r) => (
          <article className="rezervacija-kartica" key={r.id_rezervacija}>
            <h3>
              {r.ime} {r.priimek}
            </h3>

            <p>
              Barber: {r.ime_barber} {r.priimek_barber}
            </p>

            <p>{r.storitev}</p>
            <p>{r.datum}</p>

            <p>
              {String(r.zacetek).slice(0, 5)} -{" "}
              {String(r.konec).slice(0, 5)}
            </p>
          </article>
        ))}

        {!napaka && rezervacije.length === 0 && (
          <p>Trenutno ni rezervacij.</p>
        )}
      </div>
    </main>
  );
}

export default NadzornaPlosca;
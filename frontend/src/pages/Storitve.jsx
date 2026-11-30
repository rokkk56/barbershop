import { useEffect, useState } from "react";
import { pridobiStoritve } from "../services/storitve";

function Storitve() {
  const [storitve, setStoritve] = useState([]);
  const [napaka, setNapaka] = useState("");
  const [nalaganje, setNalaganje] = useState(true);

  useEffect(() => {
    pridobiStoritve()
      .then((podatki) => {
        setStoritve(podatki);
      })
      .catch(() => {
        setNapaka("Storitev trenutno ni mogoče naložiti.");
      })
      .finally(() => {
        setNalaganje(false);
      });
  }, []);

  if (nalaganje) {
    return <p className="status">Nalaganje storitev...</p>;
  }

  if (napaka) {
    return <p className="status">{napaka}</p>;
  }

  return (
    <section className="storitve">
      <h1>Naše storitve</h1>
      <p className="storitve-uvod">
        Izberi storitev, ki najbolj ustreza tvojim željam.
      </p>

      <div className="storitve-grid">
        {storitve.map((storitev) => (
          <article className="storitev-kartica" key={storitev.id_storitev}>
            <h2>{storitev.naziv}</h2>
            <p>{storitev.opis}</p>

            <div className="storitev-podatki">
              <span>{storitev.trajanje_min} min</span>
              <strong>{Number(storitev.cena).toFixed(2)} €</strong>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default Storitve;

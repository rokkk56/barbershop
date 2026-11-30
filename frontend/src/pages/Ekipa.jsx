import { useEffect, useState } from "react";
import { pridobiEkipo } from "../services/ekipa";

function Ekipa() {
  const [ekipa, setEkipa] = useState([]);
  const [napaka, setNapaka] = useState("");
  const [nalaganje, setNalaganje] = useState(true);

  useEffect(() => {
    pridobiEkipo()
      .then((podatki) => {
        setEkipa(podatki);
      })
      .catch(() => {
        setNapaka("Ekipe trenutno ni mogoče naložiti.");
      })
      .finally(() => {
        setNalaganje(false);
      });
  }, []);

  if (nalaganje) {
    return <p className="container py-5">Nalaganje ekipe...</p>;
  }

  if (napaka) {
    return <p className="container py-5">{napaka}</p>;
  }

  return (
    <section className="container py-5">
      <h1 className="text-center mb-4">Naša ekipa</h1>

      <div className="row g-4">
        {ekipa.map((brivec) => (
          <div className="col-12 col-md-6 col-lg-4" key={brivec.id_barber}>
            <article className="card h-100">
              <div className="card-body">
                <h2 className="card-title">
                  {brivec.ime} {brivec.priimek}
                </h2>

                <p className="card-text">
                  {brivec.opis}
                </p>
              </div>
            </article>
          </div>
        ))}
      </div>
    </section>
  );
}

export default Ekipa;
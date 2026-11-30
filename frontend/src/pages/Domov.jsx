
import { Link } from "react-router-dom";

function Domov() {
  return (
    <main className="domov">
      <div className="domov-vsebina">
        <p className="domov-podnaslov">DOBRODOŠLI V NAŠI BRIVNICI</p>

        <h1>Več kot samo striženje.</h1>

        <p className="domov-opis">
          Poskrbimo za urejen videz, samozavest in dobro počutje.
          Obišči nas in si privošči pravo barbershop izkušnjo.
        </p>

        <Link to="/rezervacija" className="domov-gumb">
          REZERVIRAJ TERMIN
        </Link>
      </div>
    </main>
  );
}

export default Domov;

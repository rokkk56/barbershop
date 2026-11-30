const API_URL = "http://localhost:8001/api";

export async function pridobiRezervacije() {
  const odgovor = await fetch(`${API_URL}/rezervacije.php`);

  if (!odgovor.ok) {
    throw new Error("Napaka pri pridobivanju rezervacij.");
  }

  return await odgovor.json();
}

export async function pridobiMoznostiRezervacije() {
  const odgovor = await fetch(
    `${API_URL}/moznosti-rezervacije.php`
  );

  if (!odgovor.ok) {
    throw new Error("Napaka pri pridobivanju podatkov obrazca.");
  }

  return await odgovor.json();
}

export async function pridobiProsteTermine(id_barber, datum) {
  const odgovor = await fetch(
    `${API_URL}/prosti-termini.php?id_barber=${id_barber}&datum=${datum}`
  );

  const rezultat = await odgovor.json();

  if (!odgovor.ok) {
    throw new Error(
      rezultat.napaka || "Napaka pri pridobivanju prostih terminov."
    );
  }

  return rezultat.termini;
}

export async function dodajRezervacijo(podatki) {
  const odgovor = await fetch(
    `${API_URL}/dodaj-rezervacijo.php`,
    {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(podatki),
    }
  );

  const rezultat = await odgovor.json();

  if (!odgovor.ok) {
    throw new Error(
      rezultat.napaka || "Rezervacije ni bilo mogoče dodati."
    );
  }

  return rezultat;
}

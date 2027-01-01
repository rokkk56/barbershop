const API_URL = "http://localhost:8001/api";

export async function pridobiRezervacije() {
  const odgovor = await fetch(`${API_URL}/rezervacije.php`, {
    credentials: "include",
  });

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

export async function pridobiMojeRezervacije() {
  const odgovor = await fetch(
    `${API_URL}/moje-rezervacije.php`,
    {
      credentials: "include",
    }
  );

  const rezultat = await odgovor.json();

  if (!odgovor.ok) {
    throw new Error(
      rezultat.napaka || "Napaka pri pridobivanju rezervacij."
    );
  }

  return rezultat;
}

export async function prekliciRezervacijo(id_rezervacija) {
  const odgovor = await fetch(
    `${API_URL}/preklic-rezervacije.php`,
    {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ id_rezervacija }),
    }
  );

  const rezultat = await odgovor.json();

  if (!odgovor.ok) {
    throw new Error(
      rezultat.napaka || "Rezervacije ni bilo mogoče preklicati."
    );
  }

  return rezultat;
}

export async function urediRezervacijo(podatki) {
  const odgovor = await fetch(
    `${API_URL}/uredi-rezervacijo.php`,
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
      rezultat.napaka || "Rezervacije ni bilo mogoče urediti."
    );
  }

  return rezultat;
}

export async function pridobiRezervacijeNadzornePlosce() {
  const odgovor = await fetch(
    `${API_URL}/nadzorna-plosca.php`,
    {
      credentials: "include",
    }
  );

  const rezultat = await odgovor.json();

  if (!odgovor.ok) {
    throw new Error(
      rezultat.napaka || "Napaka pri pridobivanju rezervacij."
    );
  }

  return rezultat;
}
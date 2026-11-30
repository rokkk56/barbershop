const API_URL = "http://localhost:8001/api";

export async function pridobiKomentarje() {
  const odgovor = await fetch(`${API_URL}/komentarji.php`);

  if (!odgovor.ok) {
    throw new Error("Napaka pri pridobivanju komentarjev.");
  }

  return await odgovor.json();
}

/*Dodajanje komentarja */
export async function dodajKomentar(podatki) {
  const odgovor = await fetch(
    "http://localhost:8001/api/dodaj-komentar.php",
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
    throw new Error(rezultat.napaka || "Napaka pri dodajanju mnenja.");
  }

  return rezultat;
}
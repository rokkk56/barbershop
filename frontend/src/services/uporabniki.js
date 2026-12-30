/*Pošiljanje podatkov iz Reacta v PHP */
const API_URL = "http://localhost:8001/api";

export async function registrirajUporabnika(podatki) {
  const odgovor = await fetch(`${API_URL}/registracija.php`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(podatki),
  });

  const rezultat = await odgovor.json();

  if (!odgovor.ok) {
    throw new Error(rezultat.napaka);
  }

  return rezultat;
}

/*Prijava*/

export async function prijaviUporabnika(podatki) {
  const odgovor = await fetch(`${API_URL}/prijava.php`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(podatki),
  });

  const rezultat = await odgovor.json();

  if (!odgovor.ok) {
    throw new Error(rezultat.napaka);
  }

  return rezultat;
}

export async function preveriPrijavo() {
  const odgovor = await fetch(`${API_URL}/me.php`, {
    credentials: "include",
  });

  if (!odgovor.ok) {
    return null;
  }

  return await odgovor.json();
}

/*Odjava */
export async function odjaviUporabnika() {
  const odgovor = await fetch(`${API_URL}/odjava.php`, {
    method: "POST",
    credentials: "include",
  });

  const rezultat = await odgovor.json();

  if (!odgovor.ok) {
    throw new Error(rezultat.napaka);
  }

  return rezultat;
}

/* Pridobivanje podatkov uporabniškega profila */
export async function pridobiProfil() {
  const odgovor = await fetch(`${API_URL}/profil.php`, {
    credentials: "include",
  });

  const rezultat = await odgovor.json();

  if (!odgovor.ok) {
    throw new Error(
      rezultat.napaka || "Napaka pri pridobivanju profila."
    );
  }

  return rezultat;
}
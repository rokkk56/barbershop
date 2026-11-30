const API_URL = "http://localhost:8001/api";

export async function pridobiEkipo() {
  const odgovor = await fetch(`${API_URL}/ekipa.php`);

  if (!odgovor.ok) {
    throw new Error("Napaka pri pridobivanju ekipe.");
  }

  return await odgovor.json();
}
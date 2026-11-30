const API_URL = "http://localhost:8001/api";

export async function pridobiStoritve() {
  const odgovor = await fetch(`${API_URL}/storitve.php`);

  if (!odgovor.ok) {
    throw new Error("Napaka pri pridobivanju storitev.");
  }

  return await odgovor.json();
}
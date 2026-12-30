<?php

header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit();
}

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode(["napaka" => "Napačna metoda zahteve."]);
    exit();
}

session_start();

if (!isset($_SESSION['id_uporabnik'])) {
    http_response_code(401);
    echo json_encode([
        "napaka" => "Za urejanje rezervacije se moraš prijaviti."
    ]);
    exit;
}

require_once '/var/www/config/database.php';

try {
    $podatki = json_decode(file_get_contents("php://input"), true);

    $id_rezervacija = filter_var(
        $podatki['id_rezervacija'] ?? null,
        FILTER_VALIDATE_INT
    );

    $datum = $podatki['datum'] ?? '';
    $zacetek = $podatki['zacetek'] ?? '';

    if (
        !$id_rezervacija ||
        $id_rezervacija <= 0 ||
        !is_string($datum) ||
        !preg_match('/^\d{4}-\d{2}-\d{2}$/', $datum) ||
        !is_string($zacetek) ||
        !preg_match('/^(?:[01]\d|2[0-3]):00$/', $zacetek)
    ) {
        http_response_code(400);
        echo json_encode([
            "napaka" => "Izbrani podatki niso pravilni."
        ]);
        exit;
    }

    $datumObjekt = DateTime::createFromFormat('!Y-m-d', $datum);

    if (!$datumObjekt || $datumObjekt->format('Y-m-d') !== $datum) {
        http_response_code(400);
        echo json_encode([
            "napaka" => "Datum ni veljaven."
        ]);
        exit;
    }

    if (
        $datum < date('Y-m-d') ||
        ($datum === date('Y-m-d') && $zacetek <= date('H:i'))
    ) {
        http_response_code(400);
        echo json_encode([
            "napaka" => "Izbrani termin je že v preteklosti."
        ]);
        exit;
    }

    $zacetekObjekt = DateTime::createFromFormat('!H:i', $zacetek);
    $konecObjekt = clone $zacetekObjekt;
    $konecObjekt->modify('+1 hour');

    $zacetekBaze = $zacetekObjekt->format('H:i:s');
    $konecBaze = $konecObjekt->format('H:i:s');

    $pdo->beginTransaction();

    // Pridobimo rezervacijo in preverimo lastništvo.
    $preveriRezervacijo = $pdo->prepare("
        SELECT tk_barber
        FROM rezervacija
        WHERE id_rezervacija = :id_rezervacija
          AND tk_uporabnik = :id_uporabnik
          AND (datum + zacetek) > CURRENT_TIMESTAMP
        FOR UPDATE
    ");

    $preveriRezervacijo->execute([
        "id_rezervacija" => $id_rezervacija,
        "id_uporabnik" => $_SESSION['id_uporabnik']
    ]);

    $rezervacija = $preveriRezervacijo->fetch(PDO::FETCH_ASSOC);

    if (!$rezervacija) {
        $pdo->rollBack();
        http_response_code(404);
        echo json_encode([
            "napaka" => "Rezervacije ni mogoče urediti."
        ]);
        exit;
    }

    $id_barber = $rezervacija['tk_barber'];

    // Preverimo delovni čas barberja.
    $urnik = $pdo->prepare("
        SELECT ura_od, ura_do
        FROM delovni_cas
        WHERE tk_barber = :id_barber
          AND dan_v_tednu = :dan
    ");

    $urnik->execute([
        "id_barber" => $id_barber,
        "dan" => (int)$datumObjekt->format('N')
    ]);

    $delovniCas = $urnik->fetch(PDO::FETCH_ASSOC);

    if (
        !$delovniCas ||
        $zacetekBaze < $delovniCas['ura_od'] ||
        $konecBaze > $delovniCas['ura_do']
    ) {
        $pdo->rollBack();
        http_response_code(400);
        echo json_encode([
            "napaka" => "Barber takrat ne dela."
        ]);
        exit;
    }

    // Preverimo, ali je novi termin zaseden.
    $preveriZasedenost = $pdo->prepare("
        SELECT COUNT(*)
        FROM rezervacija
        WHERE tk_barber = :id_barber
          AND datum = :datum
          AND id_rezervacija <> :id_rezervacija
          AND zacetek < :konec
          AND konec > :zacetek
    ");

    $preveriZasedenost->execute([
        "id_barber" => $id_barber,
        "datum" => $datum,
        "id_rezervacija" => $id_rezervacija,
        "zacetek" => $zacetekBaze,
        "konec" => $konecBaze
    ]);

    if ((int)$preveriZasedenost->fetchColumn() > 0) {
        $pdo->rollBack();
        http_response_code(409);
        echo json_encode([
            "napaka" => "Izbrani termin je že zaseden."
        ]);
        exit;
    }

    // Posodobimo samo datum in uro.
    $posodobi = $pdo->prepare("
        UPDATE rezervacija
        SET datum = :datum,
            zacetek = :zacetek,
            konec = :konec
        WHERE id_rezervacija = :id_rezervacija
          AND tk_uporabnik = :id_uporabnik
    ");

    $posodobi->execute([
        "datum" => $datum,
        "zacetek" => $zacetekBaze,
        "konec" => $konecBaze,
        "id_rezervacija" => $id_rezervacija,
        "id_uporabnik" => $_SESSION['id_uporabnik']
    ]);

    $pdo->commit();

    echo json_encode([
        "sporocilo" => "Rezervacija je bila uspešno posodobljena."
    ], JSON_UNESCAPED_UNICODE);

} catch (Throwable $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    http_response_code(500);
    echo json_encode([
        "napaka" => "Pri urejanju rezervacije je prišlo do napake."
    ]);
}
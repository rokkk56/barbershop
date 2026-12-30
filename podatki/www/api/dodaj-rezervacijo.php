<?php

header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

session_start();

if (!isset($_SESSION['id_uporabnik'])) {
    http_response_code(401);
    echo json_encode(["napaka" => "Za rezervacijo se moraš prijaviti."]);
    exit;
}

require_once '/var/www/config/database.php';

try {
    $podatki = json_decode(file_get_contents("php://input"), true);

    $id_barber = filter_var(
        $podatki['id_barber'] ?? null,
        FILTER_VALIDATE_INT
    );

    $id_storitev = filter_var(
        $podatki['id_storitev'] ?? null,
        FILTER_VALIDATE_INT
    );

    $datum = $podatki['datum'] ?? '';
    $zacetek = $podatki['zacetek'] ?? '';

    if (
        !$id_barber ||
        !$id_storitev ||
        !is_string($datum) ||
        !preg_match('/^\d{4}-\d{2}-\d{2}$/', $datum) ||
        !is_string($zacetek) ||
        !preg_match('/^(?:[01]\d|2[0-3]):00$/', $zacetek)
    ) {
        http_response_code(400);
        echo json_encode(["napaka" => "Izbrani podatki niso pravilni."]);
        exit;
    }

    $datumObjekt = DateTime::createFromFormat('!Y-m-d', $datum);

    if (!$datumObjekt || $datumObjekt->format('Y-m-d') !== $datum) {
        http_response_code(400);
        echo json_encode(["napaka" => "Datum ni veljaven."]);
        exit;
    }

    $zacetekObjekt = DateTime::createFromFormat('!H:i', $zacetek);
    $konecObjekt = clone $zacetekObjekt;
    $konecObjekt->modify('+1 hour');

    $zacetekBaze = $zacetekObjekt->format('H:i:s');
    $konecBaze = $konecObjekt->format('H:i:s');

    if (
        $datum < date('Y-m-d') ||
        ($datum === date('Y-m-d') && $zacetek <= date('H:i'))
    ) {
        http_response_code(400);
        echo json_encode(["napaka" => "Izbrani termin je že v preteklosti."]);
        exit;
    }

    $pdo->beginTransaction();

    // Preverimo, ali barber dela na izbrani dan.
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
        echo json_encode(["napaka" => "Barber takrat ne dela."]);
        exit;
    }

    // Preverimo, ali izbrana storitev obstaja.
    $storitev = $pdo->prepare("
        SELECT id_storitev
        FROM storitev
        WHERE id_storitev = :id_storitev
    ");

    $storitev->execute([
        "id_storitev" => $id_storitev
    ]);

    if (!$storitev->fetch()) {
        $pdo->rollBack();
        http_response_code(400);
        echo json_encode(["napaka" => "Izbrana storitev ne obstaja."]);
        exit;
    }

    // Preverimo, ali je termin že zaseden.
    $preveriZasedenost = $pdo->prepare("
        SELECT COUNT(*)
        FROM rezervacija
        WHERE tk_barber = :id_barber
          AND datum = :datum
          AND zacetek < :konec
          AND konec > :zacetek
    ");

    $preveriZasedenost->execute([
        "id_barber" => $id_barber,
        "datum" => $datum,
        "zacetek" => $zacetekBaze,
        "konec" => $konecBaze
    ]);

    if ((int)$preveriZasedenost->fetchColumn() > 0) {
        $pdo->rollBack();
        http_response_code(409);
        echo json_encode(["napaka" => "Izbrani termin je že zaseden."]);
        exit;
    }

    // Shranimo rezervacijo za prijavljenega uporabnika.
    $vstavi = $pdo->prepare("
        INSERT INTO rezervacija (
            datum,
            zacetek,
            konec,
            tk_uporabnik,
            tk_barber,
            tk_storitev
        )
        VALUES (
            :datum,
            :zacetek,
            :konec,
            :id_uporabnik,
            :id_barber,
            :id_storitev
        )
    ");

    $vstavi->execute([
        "datum" => $datum,
        "zacetek" => $zacetekBaze,
        "konec" => $konecBaze,
        "id_uporabnik" => $_SESSION['id_uporabnik'],
        "id_barber" => $id_barber,
        "id_storitev" => $id_storitev
    ]);

    $pdo->commit();

    echo json_encode([
        "sporocilo" => "Rezervacija je bila uspešno dodana."
    ], JSON_UNESCAPED_UNICODE);

} catch (Throwable $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    http_response_code(500);
    echo json_encode([
        "napaka" => "Pri shranjevanju rezervacije je prišlo do napake."
    ]);
}

<?php

header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit;
}

require_once '/var/www/config/database.php';

$id_barber = filter_input(INPUT_GET, 'id_barber', FILTER_VALIDATE_INT);
$datum = $_GET['datum'] ?? '';

if (!$id_barber || !preg_match('/^\d{4}-\d{2}-\d{2}$/', $datum)) {
    http_response_code(400);
    echo json_encode(["napaka" => "Izberi barberja in veljaven datum."]);
    exit;
}

try {
    $datumObjekt = DateTime::createFromFormat('!Y-m-d', $datum);

    if (!$datumObjekt || $datumObjekt->format('Y-m-d') !== $datum) {
        http_response_code(400);
        echo json_encode(["napaka" => "Datum ni veljaven."]);
        exit;
    }

    if ($datum < date('Y-m-d')) {
        echo json_encode(["termini" => []]);
        exit;
    }

    $dan = $datumObjekt->format('N');

    // Pridobimo delovni čas barberja.
    $poizvedba = $pdo->prepare("
        SELECT ura_od, ura_do
        FROM delovni_cas
        WHERE tk_barber = :barber
          AND dan_v_tednu = :dan
    ");

    $poizvedba->execute([
        "barber" => $id_barber,
        "dan" => $dan
    ]);

    $urnik = $poizvedba->fetch(PDO::FETCH_ASSOC);

    if (!$urnik) {
        echo json_encode(["termini" => []]);
        exit;
    }

    // Pridobimo obstoječe rezervacije.
    $poizvedba = $pdo->prepare("
        SELECT zacetek, konec
        FROM rezervacija
        WHERE tk_barber = :barber
          AND datum = :datum
    ");

    $poizvedba->execute([
        "barber" => $id_barber,
        "datum" => $datum
    ]);

    $zasedeneUre = $poizvedba->fetchAll(PDO::FETCH_ASSOC);

    $termini = [];
    $ura = new DateTime($urnik['ura_od']);
    $konecDelovnegaCasa = new DateTime($urnik['ura_do']);

    while (true) {
        $konecTermina = clone $ura;
        $konecTermina->modify('+1 hour');

        if ($konecTermina > $konecDelovnegaCasa) {
            break;
        }

        $zacetek = $ura->format('H:i:s');
        $konec = $konecTermina->format('H:i:s');

        $jeZaseden = false;

        foreach ($zasedeneUre as $rezervacija) {
            if (
                $zacetek < $rezervacija['konec'] &&
                $konec > $rezervacija['zacetek']
            ) {
                $jeZaseden = true;
                break;
            }
        }

        if (
            !$jeZaseden &&
            ($datum !== date('Y-m-d') || $ura->format('H:i') > date('H:i'))
        ) {
            $termini[] = $ura->format('H:i');
        }

        $ura->modify('+1 hour');
    }

    echo json_encode(["termini" => $termini]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "napaka" => "Napaka pri pridobivanju prostih terminov."
    ]);
}
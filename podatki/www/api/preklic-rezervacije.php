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
    echo json_encode([
        "napaka" => "Za preklic se moraš prijaviti."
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

    if (!$id_rezervacija || $id_rezervacija <= 0) {
        http_response_code(400);
        echo json_encode([
            "napaka" => "ID rezervacije ni veljaven."
        ]);
        exit;
    }

    $izbrisi = $pdo->prepare("
        DELETE FROM rezervacija
        WHERE id_rezervacija = :id_rezervacija
          AND tk_uporabnik = :id_uporabnik
          AND (datum + zacetek) > CURRENT_TIMESTAMP
    ");

    $izbrisi->execute([
        "id_rezervacija" => $id_rezervacija,
        "id_uporabnik" => $_SESSION['id_uporabnik']
    ]);

    if ($izbrisi->rowCount() === 0) {
        http_response_code(404);
        echo json_encode([
            "napaka" => "Rezervacije ni mogoče preklicati."
        ]);
        exit;
    }

    echo json_encode([
        "sporocilo" => "Rezervacija je bila uspešno preklicana."
    ], JSON_UNESCAPED_UNICODE);

} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode([
        "napaka" => "Pri preklicu rezervacije je prišlo do napake."
    ]);
}
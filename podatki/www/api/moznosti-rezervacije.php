<?php

header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

require_once '/var/www/config/database.php';

try {
    $brivci = $pdo->query("
        SELECT b.id_barber, u.ime, u.priimek
        FROM barber b
        JOIN uporabnik u ON u.id_uporabnik = b.tk_uporabnik
        ORDER BY u.priimek, u.ime
    ")->fetchAll(PDO::FETCH_ASSOC);

    $storitve = $pdo->query("
        SELECT id_storitev, naziv, cena
        FROM storitev
        ORDER BY naziv
    ")->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        "brivci" => $brivci,
        "storitve" => $storitve
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "napaka" => "Napaka pri pridobivanju podatkov obrazca."
    ], JSON_UNESCAPED_UNICODE);
}
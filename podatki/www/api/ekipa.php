<?php

header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

header("Content-Type: application/json; charset=UTF-8");

require_once '/var/www/config/database.php';

try {
    $sql = "
        SELECT
            b.id_barber,
            u.ime,
            u.priimek,
            b.opis
        FROM barber b
        JOIN uporabnik u ON b.tk_uporabnik = u.id_uporabnik
        ORDER BY u.priimek, u.ime
    ";

    $stmt = $pdo->prepare($sql);
    $stmt->execute();

    echo json_encode(
        $stmt->fetchAll(PDO::FETCH_ASSOC),
        JSON_UNESCAPED_UNICODE
    );

} catch (PDOException $e) {
    http_response_code(500);

    echo json_encode([
        "napaka" => "Napaka pri pridobivanju ekipe."
    ]);
}
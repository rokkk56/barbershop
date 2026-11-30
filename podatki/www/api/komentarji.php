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
            k.id_komentar,
            k.ocena,
            k.besedilo,
            k.datum,
            u.ime,
            u.priimek,
            ub.ime AS ime_barber,
            ub.priimek AS priimek_barber
        FROM komentar k
        JOIN uporabnik u ON k.tk_uporabnik = u.id_uporabnik
        JOIN barber b ON k.tk_barber = b.id_barber
        JOIN uporabnik ub ON b.tk_uporabnik = ub.id_uporabnik
        ORDER BY k.datum DESC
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
        "napaka" => "Napaka pri pridobivanju komentarjev."
    ]);
}
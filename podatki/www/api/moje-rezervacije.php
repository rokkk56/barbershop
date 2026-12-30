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

session_start();

if (!isset($_SESSION['id_uporabnik'])) {
    http_response_code(401);
    echo json_encode([
        "napaka" => "Za pregled rezervacij se moraš prijaviti."
    ]);
    exit;
}

require_once '/var/www/config/database.php';

try {
    $sql = "
        SELECT
            r.id_rezervacija,
            r.datum,
            r.zacetek,
            r.konec,
            r.tk_barber AS id_barber,
            r.tk_storitev AS id_storitev,
            s.naziv AS storitev,
            s.cena,
            s.trajanje_min,
            ub.ime AS ime_barber,
            ub.priimek AS priimek_barber
        FROM rezervacija r
        JOIN storitev s
            ON r.tk_storitev = s.id_storitev
        JOIN barber b
            ON r.tk_barber = b.id_barber
        JOIN uporabnik ub
            ON b.tk_uporabnik = ub.id_uporabnik
        WHERE r.tk_uporabnik = :id_uporabnik
        ORDER BY r.datum, r.zacetek
    ";

    $poizvedba = $pdo->prepare($sql);

    $poizvedba->execute([
        "id_uporabnik" => $_SESSION['id_uporabnik']
    ]);

    echo json_encode(
        $poizvedba->fetchAll(PDO::FETCH_ASSOC),
        JSON_UNESCAPED_UNICODE
    );

} catch (PDOException $e) {
    http_response_code(500);

    echo json_encode([
        "napaka" => "Napaka pri pridobivanju rezervacij."
    ]);
}
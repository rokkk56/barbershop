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

require_once 'auth.php';

zahtevajVlogo(['barber', 'administrator']);

require_once '/var/www/config/database.php';

try {
    $sql = "
        SELECT
            r.id_rezervacija,
            r.datum,
            r.zacetek,
            r.konec,
            u.ime,
            u.priimek,
            s.naziv AS storitev,
            ub.ime AS ime_barber,
            ub.priimek AS priimek_barber
        FROM rezervacija r
        JOIN uporabnik u
            ON r.tk_uporabnik = u.id_uporabnik
        JOIN storitev s
            ON r.tk_storitev = s.id_storitev
        JOIN barber b
            ON r.tk_barber = b.id_barber
        JOIN uporabnik ub
            ON b.tk_uporabnik = ub.id_uporabnik
    ";

    if ($_SESSION['vloga'] === 'barber') {
        $sql .= "
            WHERE b.tk_uporabnik = :id_uporabnik
        ";
    }

    $sql .= "
        ORDER BY r.datum, r.zacetek
    ";

    $stmt = $pdo->prepare($sql);

    if ($_SESSION['vloga'] === 'barber') {
        $stmt->execute([
            "id_uporabnik" => $_SESSION['id_uporabnik']
        ]);
    } else {
        $stmt->execute();
    }

    echo json_encode(
        $stmt->fetchAll(PDO::FETCH_ASSOC),
        JSON_UNESCAPED_UNICODE
    );

} catch (PDOException $e) {
    http_response_code(500);

    echo json_encode([
        "napaka" => "Napaka pri pridobivanju rezervacij."
    ]);
}
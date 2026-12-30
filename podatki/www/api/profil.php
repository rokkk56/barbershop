<?php

header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit;
}

session_start();

if (!isset($_SESSION['id_uporabnik'])) {
    http_response_code(401);
    echo json_encode(["napaka" => "Uporabnik ni prijavljen."]);
    exit;
}

require_once "/var/www/config/database.php";

try {
    $sql = "SELECT id_uporabnik, ime, priimek, email, telefon, vloga
            FROM uporabnik
            WHERE id_uporabnik = :id_uporabnik";

    $poizvedba = $pdo->prepare($sql);

    $poizvedba->execute([
        ":id_uporabnik" => $_SESSION['id_uporabnik']
    ]);

    $uporabnik = $poizvedba->fetch(PDO::FETCH_ASSOC);

    if (!$uporabnik) {
        http_response_code(404);
        echo json_encode(["napaka" => "Uporabnik ne obstaja."]);
        exit;
    }

    echo json_encode($uporabnik);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "napaka" => "Napaka pri pridobivanju podatkov profila."
    ]);
}
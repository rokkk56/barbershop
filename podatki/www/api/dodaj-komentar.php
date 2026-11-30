<?php

header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Credentials: true");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

header("Content-Type: application/json; charset=UTF-8");

session_start();

require_once '/var/www/config/database.php';

if (!isset($_SESSION['id_uporabnik'])) {
    http_response_code(401);
    echo json_encode(["napaka" => "Za oddajo mnenja se moraš prijaviti."]);
    exit;
}

try {
    $podatki = json_decode(file_get_contents("php://input"), true);

    $id_barber = (int)($podatki['id_barber'] ?? 0);
    $ocena = (int)($podatki['ocena'] ?? 0);
    $besedilo = trim($podatki['besedilo'] ?? '');

    if ($id_barber <= 0 || $ocena < 1 || $ocena > 5 || $besedilo === '') {
        http_response_code(400);
        echo json_encode(["napaka" => "Izpolni vsa polja pravilno."]);
        exit;
    }

    $sql = "
        INSERT INTO komentar (ocena, besedilo, tk_barber, tk_uporabnik)
        VALUES (:ocena, :besedilo, :barber, :uporabnik)
    ";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        ':ocena' => $ocena,
        ':besedilo' => $besedilo,
        ':barber' => $id_barber,
        ':uporabnik' => $_SESSION['id_uporabnik']
    ]);

    echo json_encode([
        "sporocilo" => "Mnenje je bilo uspešno dodano."
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "napaka" => "Napaka pri dodajanju mnenja."
    ]);
}
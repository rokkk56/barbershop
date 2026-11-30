<?php

header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit;
}

require_once '/var/www/config/database.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(["napaka" => "Nedovoljena metoda."]);
    exit;
}

$podatki = json_decode(file_get_contents("php://input"), true);

$ime = trim($podatki['ime'] ?? '');
$priimek = trim($podatki['priimek'] ?? '');
$email = trim($podatki['email'] ?? '');
$telefon = trim($podatki['telefon'] ?? '');
$geslo = $podatki['geslo'] ?? '';

if ($ime === '' || $priimek === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || $telefon === '' || !is_string($geslo) || strlen($geslo) < 8) {
    http_response_code(400);
    echo json_encode(["napaka" => "Preveri podatke. Geslo mora imeti vsaj 8 znakov."]);
    exit;
}

try {
    $preveri = $pdo->prepare("SELECT id_uporabnik FROM uporabnik WHERE email = :email");
    $preveri->execute(["email" => $email]);

    if ($preveri->fetch()) {
        http_response_code(409);
        echo json_encode(["napaka" => "E-poštni naslov že obstaja."]);
        exit;
    }

    $geslo = password_hash($geslo, PASSWORD_DEFAULT);

    $vstavi = $pdo->prepare("
        INSERT INTO uporabnik (ime, priimek, email, geslo, telefon, vloga)
        VALUES (:ime, :priimek, :email, :geslo, :telefon, 'stranka')
    ");

    $vstavi->execute([
        "ime" => $ime,
        "priimek" => $priimek,
        "email" => $email,
        "geslo" => $geslo,
        "telefon" => $telefon
    ]);

    echo json_encode(["sporocilo" => "Registracija je bila uspešna."]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["napaka" => "Napaka pri registraciji."]);
}
<?php

header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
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

session_set_cookie_params([
    "httponly" => true,
    "samesite" => "Lax",
    "secure" => false
]);

session_start();

$podatki = json_decode(file_get_contents("php://input"), true);

$email = trim($podatki['email'] ?? '');
$geslo = $podatki['geslo'] ?? '';

if ($email === '' || !is_string($geslo) || $geslo === '') {
    http_response_code(400);
    echo json_encode(["napaka" => "Vnesi e-pošto in geslo."]);
    exit;
}

try {
    $stmt = $pdo->prepare("
        SELECT id_uporabnik, ime, priimek, email, geslo, vloga
        FROM uporabnik
        WHERE email = :email
    ");

    $stmt->execute(["email" => $email]);
    $uporabnik = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$uporabnik || !password_verify($geslo, $uporabnik['geslo'])) {
        http_response_code(401);
        echo json_encode(["napaka" => "Napačna e-pošta ali geslo."]);
        exit;
    }

    session_regenerate_id(true);

    $_SESSION['id_uporabnik'] = $uporabnik['id_uporabnik'];
    $_SESSION['ime'] = $uporabnik['ime'];
    $_SESSION['vloga'] = $uporabnik['vloga'];

    unset($uporabnik['geslo']);

    echo json_encode([
        "sporocilo" => "Prijava je bila uspešna.",
        "uporabnik" => $uporabnik
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["napaka" => "Napaka pri prijavi."]);
}

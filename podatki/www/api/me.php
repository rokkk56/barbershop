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

echo json_encode([
    "id_uporabnik" => $_SESSION['id_uporabnik'],
    "ime" => $_SESSION['ime'],
    "vloga" => $_SESSION['vloga']
]);

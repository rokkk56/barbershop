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
    $sql = "SELECT * FROM storitev";
    $stmt = $pdo->prepare($sql);
    $stmt->execute();

    $storitve = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode($storitve, JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    http_response_code(500);

    echo json_encode([
        "napaka" => "Napaka pri pridobivanju storitev."
    ]);
}

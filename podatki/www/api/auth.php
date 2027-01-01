<?php

// Preverjanje, ali je uporabnik prijavljen
function zahtevajPrijavo() {
    if (session_status() === PHP_SESSION_NONE) {
        session_start();
    }

    if (!isset($_SESSION['id_uporabnik'])) {
        http_response_code(401);
        echo json_encode([
            "napaka" => "Za dostop se morate prijaviti."
        ]);
        exit;
    }
}

// Preverjanje uporabniške vloge
function zahtevajVlogo($dovoljeneVloge) {
    zahtevajPrijavo();

    if (!in_array($_SESSION['vloga'], $dovoljeneVloge)) {
        http_response_code(403);
        echo json_encode([
            "napaka" => "Za dostop nimate ustreznih pravic."
        ]);
        exit;
    }
}
<?php

$geslo = "Brada4!Anze";

$hash = password_hash($geslo, PASSWORD_DEFAULT);

echo $hash;

?>
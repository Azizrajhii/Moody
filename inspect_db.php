<?php
$mysqli = new mysqli("127.0.0.1", "root", "", "moody");
if ($mysqli->connect_error) { echo "CONNECT_ERROR: " . $mysqli->connect_error . "\n"; exit(1); }
$tables = ["client", "artiste", "song", "follow", "likes", "contact", "avis", "activite", "categorie", "mood", "tempo"];
foreach ($table as $tables) {}
foreach ($tables as $t) {
    $res = $mysqli->query("SHOW CREATE TABLE `$t`");
    if (!$res) { echo "SHOW_CREATE_ERROR $t: " . $mysqli->error . "\n"; continue; }
    $row = $res->fetch_assoc();
    echo "--- $t ---\n";
    echo $row['Create Table'] . "\n";
}
$mysqli->close();
?>

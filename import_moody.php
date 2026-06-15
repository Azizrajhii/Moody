<?php
$dumpFile = 'C:\\Users\\rajhi\\Moody\\moody.sql';
if (!file_exists($dumpFile)) {
    echo "DUMP_NOT_FOUND: $dumpFile\n";
    exit(1);
}
$dump = file_get_contents($dumpFile);
if ($dump === false) {
    echo "DUMP_READ_ERROR\n";
    exit(1);
}
$mysqli = new mysqli('127.0.0.1', 'root', '', 'moody');
if ($mysqli->connect_error) {
    echo "CONNECT_ERROR: " . $mysqli->connect_error . "\n";
    exit(1);
}
if (! $mysqli->multi_query($dump)) {
    echo "IMPORT_ERROR: " . $mysqli->error . "\n";
    exit(1);
}
while ($mysqli->more_results() && $mysqli->next_result()) {
    if ($result = $mysqli->store_result()) {
        $result->free();
    }
}
if ($mysqli->error) {
    echo "IMPORT_FINISH_ERROR: " . $mysqli->error . "\n";
    exit(1);
}
echo "IMPORT_OK\n";
?>

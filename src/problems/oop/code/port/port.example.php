
$port = new Port();
$atlas = new Ship("Atlas", "unload", ["C1", "C2"], [new Container("C1", 10), new Container("C2", 12)]);
$borealis = new Ship("Borealis", "load", ["C2"]);
$port->arrive($atlas);
$port->arrive($borealis);
$port->process("Atlas");
$port->process("Borealis");
$port->depart("Atlas");
echo json_encode($port->yard->codes()), " ", json_encode($port->docked()), "\n";
print_r($port->log);


$yard = new Yard();
$crane = new Crane();
$atlas = new Ship("Atlas", "unload", ["C1"], [new Container("C1", 10)]);
$borealis = new Ship("Borealis", "load", ["C1"]);
$crane->unload($atlas, $yard, "C1");
$crane->load($borealis, $yard, "C1");
echo json_encode($yard->codes()), " ", json_encode($borealis->done()), " ", $crane->moves, "\n";

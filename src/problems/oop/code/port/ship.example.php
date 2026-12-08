
$atlas = new Ship("Atlas", "unload", ["C1", "C2"], [new Container("C1", 10), new Container("C2", 12)]);
$borealis = new Ship("Borealis", "load", ["C3"]);
$atlas->takeOff("C1");
echo json_encode($atlas->remaining()), " ", json_encode($borealis->remaining()), " ", json_encode($atlas->done()), "\n";

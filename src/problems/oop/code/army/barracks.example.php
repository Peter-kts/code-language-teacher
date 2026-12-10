$camp = new Barracks(300);
$camp->train("archer", "Ada");
$camp->train("cavalry", "Cy");
echo json_encode($camp->roster()), " ", $camp->gold, " ", $camp->count("archer"), "\n";

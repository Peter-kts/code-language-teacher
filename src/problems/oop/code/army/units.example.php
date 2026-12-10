$ada = new Archer("Ada");
$bo = new Footman("Bo");
$cy = new Cavalry("Cy");
$ada->strike($bo);
$cy->strike($ada);
$cy->strike($ada);
foreach ([$ada, $bo, $cy] as $unit) echo $unit->describe(), "\n";

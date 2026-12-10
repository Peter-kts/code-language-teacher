$ada = new Archer("Ada");
$cy = new Cavalry("Cy");
$sam = new Spearman("Sam");
$cy->strike($ada);
$sam->strike($cy);
$ada->strike($sam);
foreach ([$ada, $cy, $sam] as $unit) echo $unit->describe(), "\n";

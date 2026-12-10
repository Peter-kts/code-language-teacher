$red = new Squad("Red");
foreach ([new Cavalry("Cy"), new Spearman("Sam"), new Archer("Ada")] as $unit) $red->add($unit);
$blue = new Squad("Blue");
foreach ([new Footman("Bo"), new Archer("Al")] as $unit) $blue->add($unit);
$battle = new Battle($red, $blue);
echo $battle->fight(), "\n";
foreach ($battle->log as $line) echo $line, "\n";

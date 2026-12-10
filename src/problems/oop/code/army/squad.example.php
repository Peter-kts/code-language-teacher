$red = new Squad("Red");
$red->add(new Cavalry("Cy"));
$red->add(new Archer("Ada"));
$blue = new Squad("Blue");
$blue->add(new Archer("Bo"));
$blue->add(new Spearman("Sam"));
echo $red->attack($blue), " ", json_encode($blue->alive()), " ", $blue->front()->describe(), "\n";

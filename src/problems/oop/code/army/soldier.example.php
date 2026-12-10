$ada = new Soldier("Ada", 30, 6);
$bo = new Soldier("Bo", 20, 4);
$ada->strike($bo);
$bo->strike($ada);
$ada->heal(10);
echo $ada->hp, " ", $bo->hp, " ", json_encode($bo->isAlive()), "\n";

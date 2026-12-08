
$yard = new Yard();
$yard->add(new Container("C1", 10));
$yard->add(new Container("C2", 12));
$yard->take("C1");
print_r($yard->codes());
var_dump($yard->has("C1"));

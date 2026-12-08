<?php
class Container {
    public function __construct(public string $code, public int $weight) {}

    public function __toString(): string {
        return "Container({$this->code}, {$this->weight}t)";
    }

    public function equals($other): bool {
        return $other instanceof Container && $this->code === $other->code;
    }
}

$a = new Container("C1", 10);
$b = new Container("C1", 10);
echo $a, "\n";
var_dump($a->equals($b), $a === $b);

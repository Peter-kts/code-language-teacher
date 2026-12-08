<?php
class Container {
    public function __construct(public string $code, public int $weight) {}
}

class Truck {
    public array $containers = [];

    public function __construct(public int $capacity) {}

    public function totalWeight(): int {
        $total = 0;
        foreach ($this->containers as $c) $total += $c->weight;
        return $total;
    }

    public function load(Container $container): bool {
        if ($this->totalWeight() + $container->weight > $this->capacity) return false;
        $this->containers[] = $container;
        return true;
    }

    public function codes(): array {
        return array_map(fn($c) => $c->code, $this->containers);
    }
}

$truck = new Truck(25);
$truck->load(new Container("C1", 10));
$truck->load(new Container("C2", 12));
$truck->load(new Container("C3", 8));
echo implode(", ", $truck->codes()), " ", $truck->totalWeight(), "\n";

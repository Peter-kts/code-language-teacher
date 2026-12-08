<?php
class Ship {
    public static array $manifest = [];

    public function __construct(public string $name) {}

    public function add(string $container): void {
        self::$manifest[] = $container;
    }

    public function list(): array {
        return self::$manifest;
    }
}

class Truck {
    public array $load = [];

    public function __construct(public string $name) {}
}

$atlas = new Ship("Atlas");
$borealis = new Ship("Borealis");
$atlas->add("C1");
echo json_encode($borealis->list()), "\n";
echo json_encode($atlas->list() === $borealis->list()), "\n";

$t1 = new Truck("T1");
$t2 = new Truck("T2");
$t1->load[] = "C2";
echo json_encode($t2->load), "\n";

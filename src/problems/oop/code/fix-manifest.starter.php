<?php
// Every Ship shares one manifest, kept on the class. Fix it so each ship has its own,
// reached as $ship->manifest.
class Ship {
    public static array $manifest = [];

    public function __construct(public string $name) {}

    public function add(string $container): void {
        self::$manifest[] = $container;
    }

    public function count(): int {
        return count(self::$manifest);
    }
}

$atlas = new Ship("Atlas");
$borealis = new Ship("Borealis");
$atlas->add("C1");
$atlas->add("C2");
echo $atlas->count(), " ", $borealis->count(), "\n";

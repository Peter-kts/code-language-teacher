<?php
class Ship {
    public array $manifest = []; // no static: each ship gets an array of its own

    public function __construct(public string $name) {}

    public function add(string $container): void {
        $this->manifest[] = $container;
    }

    public function count(): int {
        return count($this->manifest);
    }
}

$atlas = new Ship("Atlas");
$borealis = new Ship("Borealis");
$atlas->add("C1");
$atlas->add("C2");
echo $atlas->count(), " ", $borealis->count(), "\n";

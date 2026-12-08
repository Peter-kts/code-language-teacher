<?php
class Ship {
    public static int $built = 0; // how many ships have been made: one number for the whole class
    public int $number;

    public function __construct(public string $name) {
        self::$built += 1;
        $this->number = self::$built;
    }
}

$atlas = new Ship("Atlas");
$borealis = new Ship("Borealis");
echo Ship::$built, "\n";

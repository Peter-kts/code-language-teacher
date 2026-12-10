class Barracks {
    // Class data: the same price list for every barracks, so it lives on the class.
    public const COSTS = ["archer" => 50, "footman" => 60, "cavalry" => 100];
    public const KINDS = ["archer" => Archer::class, "footman" => Footman::class, "cavalry" => Cavalry::class];

    public array $units = [];

    public function __construct(public int $gold) {} // object data: each barracks has its own purse

    public function train(string $kind, string $name): Unit {
        if (!isset(self::KINDS[$kind])) throw new InvalidArgumentException("no unit called $kind");
        $cost = self::COSTS[$kind];
        if ($cost > $this->gold) throw new RuntimeException("a $kind costs $cost, and there is only {$this->gold} gold");
        $class = self::KINDS[$kind]; // a class name, like "Archer"
        $unit = new $class($name);   // new works with a name held in a variable
        $this->gold -= $cost;
        $this->units[] = $unit;
        return $unit;
    }

    public function roster(): array {
        return array_map(fn($unit) => $unit->name, $this->units);
    }

    public function count(string $kind): int {
        return count(array_filter($this->units, fn($unit) => $unit->kind === $kind));
    }
}

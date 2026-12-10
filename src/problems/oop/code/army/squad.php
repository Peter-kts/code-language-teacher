class Squad {
    public array $units = []; // composition: a squad has units, it isn't one

    public function __construct(public string $name) {}

    public function add(Unit $unit): int {
        // true: compare objects by identity (the same unit), not by equal fields
        if (in_array($unit, $this->units, true)) throw new RuntimeException("{$unit->name} is already in {$this->name}");
        if (!$unit->isAlive()) throw new RuntimeException("{$unit->name} has fallen and can't join");
        $this->units[] = $unit;
        return count($this->units);
    }

    public function alive(): array {
        $names = [];
        foreach ($this->units as $unit) {
            if ($unit->isAlive()) $names[] = $unit->name;
        }
        return $names;
    }

    public function front(): ?Unit {
        foreach ($this->units as $unit) {
            if ($unit->isAlive()) return $unit;
        }
        return null;
    }

    public function strength(): int {
        $total = 0;
        foreach ($this->units as $unit) {
            if ($unit->isAlive()) $total += $unit->attack;
        }
        return $total;
    }

    public function defeated(): bool {
        return $this->front() === null;
    }

    public function attack(Squad $enemy): int {
        $fallen = 0;
        foreach ($this->units as $unit) {
            $target = $enemy->front(); // ask again each time: the last strike may have felled the front
            if ($target === null) break;
            if (!$unit->isAlive()) continue;
            $unit->strike($target); // the unit knows its own bonuses and charge
            if (!$target->isAlive()) $fallen += 1;
        }
        return $fallen;
    }
}

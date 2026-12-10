class Unit {
    public int $maxHp;

    public function __construct(public string $name, public string $kind, public int $hp, public int $attack) {
        $this->maxHp = $hp;
    }

    public function isAlive(): bool {
        return $this->hp > 0;
    }

    public function describe(): string {
        return "{$this->name} the {$this->kind}, {$this->hp}/{$this->maxHp} hp";
    }

    public function takeDamage(int $amount): int {
        if ($amount < 0) throw new InvalidArgumentException("damage can't be negative");
        $this->hp = max(0, $this->hp - $amount);
        return $this->hp;
    }

    // How hard this strike hits. strike calls it once per strike; Cavalry changes it.
    public function strikePower(): int {
        return $this->attack;
    }

    public function strike(Unit $target): int {
        if (!$this->isAlive()) throw new RuntimeException("{$this->name} has fallen and can't strike");
        if (!$target->isAlive()) throw new RuntimeException("{$target->name} has already fallen");
        return $target->takeDamage($this->strikePower());
    }
}

class Archer extends Unit {
    public int $range = 3; // only archers have a range

    public function __construct(string $name) {
        parent::__construct($name, "archer", 30, 8);
    }
}

class Footman extends Unit {
    public function __construct(string $name) {
        parent::__construct($name, "footman", 50, 6);
    }

    // The shield takes half of every hit (rounded down), then Unit does the rest.
    public function takeDamage(int $amount): int {
        return parent::takeDamage(intdiv($amount, 2));
    }
}

class Cavalry extends Unit {
    public bool $charged = false; // the first strike is a charge

    public function __construct(string $name) {
        parent::__construct($name, "cavalry", 40, 7);
    }

    public function strikePower(): int {
        if ($this->charged) return $this->attack;
        $this->charged = true;
        return $this->attack * 2;
    }
}

class Soldier {
    public int $maxHp; // remember full health, so heal knows where to stop

    public function __construct(public string $name, public int $hp, public int $attack) {
        $this->maxHp = $hp;
    }

    public function isAlive(): bool {
        return $this->hp > 0;
    }

    public function takeDamage(int $amount): int {
        if ($amount < 0) throw new InvalidArgumentException("damage can't be negative");
        $this->hp = max(0, $this->hp - $amount); // never below 0
        return $this->hp;
    }

    public function heal(int $amount): int {
        if (!$this->isAlive()) throw new RuntimeException("{$this->name} has fallen and can't be healed");
        $this->hp = min($this->maxHp, $this->hp + $amount); // never above full health
        return $this->hp;
    }

    public function strike(Soldier $other): int {
        if (!$this->isAlive()) throw new RuntimeException("{$this->name} has fallen and can't strike");
        if (!$other->isAlive()) throw new RuntimeException("{$other->name} has already fallen");
        return $other->takeDamage($this->attack); // ask the other soldier to take the hit
    }
}

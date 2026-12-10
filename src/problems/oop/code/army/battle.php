class Battle {
    public int $rounds = 0;
    public array $log = [];
    public ?string $winner = null;

    public function __construct(public Squad $attacker, public Squad $defender) {
        if ($attacker === $defender) throw new InvalidArgumentException("a squad can't fight itself");
        if ($attacker->defeated() || $defender->defeated()) throw new InvalidArgumentException("both squads need someone standing");
    }

    private function note(): void {
        $a = $this->attacker;
        $d = $this->defender;
        $this->log[] = "round {$this->rounds}: {$a->name} " . count($a->alive()) . ", {$d->name} " . count($d->alive());
    }

    public function fight(int $maxRounds = 20): string {
        if ($this->winner !== null) throw new RuntimeException("this battle is over: {$this->winner} won");
        for ($i = 0; $i < $maxRounds; $i++) { // $maxRounds more rounds, at most
            $this->rounds += 1;
            $this->attacker->attack($this->defender);
            if ($this->defender->defeated()) {
                $this->winner = $this->attacker->name;
            } else {
                $this->defender->attack($this->attacker);
                if ($this->attacker->defeated()) $this->winner = $this->defender->name;
            }
            $this->note();
            if ($this->winner !== null) return $this->winner;
        }
        return "draw";
    }
}

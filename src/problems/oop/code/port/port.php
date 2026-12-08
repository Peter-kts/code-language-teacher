class Port {
    public Yard $yard;
    public Crane $crane;
    private array $ships = []; // name => Ship, the ships docked now
    public array $log = [];

    public function __construct() {
        $this->yard = new Yard();
        $this->crane = new Crane();
    }

    public function arrive(Ship $ship): void {
        if (isset($this->ships[$ship->name])) throw new RuntimeException("{$ship->name} is already docked");
        $this->ships[$ship->name] = $ship;
        $this->log[] = "{$ship->name} arrived to {$ship->mode}";
    }

    // Move every container on the ship's manifest. Returns how many moved.
    public function process(string $name): int {
        $ship = $this->ship($name);
        $codes = $ship->remaining();
        // Check all of them first, so the port never stops halfway through a ship.
        $loading = $ship->mode === "load";
        $problem = array_filter($codes, fn($c) => $loading ? !$this->yard->has($c) : $this->yard->has($c));
        if ($problem) throw new RuntimeException("the yard " . ($loading ? "doesn't have " : "already has ") . implode(", ", $problem));
        foreach ($codes as $code) {
            if ($loading) {
                $this->crane->load($ship, $this->yard, $code);
                $this->log[] = "loaded $code onto $name";
            } else {
                $this->crane->unload($ship, $this->yard, $code);
                $this->log[] = "unloaded $code from $name";
            }
        }
        return count($codes);
    }

    public function depart(string $name): void {
        $ship = $this->ship($name);
        if (!$ship->done()) throw new RuntimeException("$name still has work: " . implode(", ", $ship->remaining()));
        unset($this->ships[$name]);
        $this->log[] = "$name departed";
    }

    public function docked(): array {
        $names = array_map('strval', array_keys($this->ships));
        sort($names);
        return $names;
    }

    // private: only this class's own methods can call it.
    private function ship(string $name): Ship {
        if (!isset($this->ships[$name])) throw new RuntimeException("$name is not docked");
        return $this->ships[$name];
    }
}

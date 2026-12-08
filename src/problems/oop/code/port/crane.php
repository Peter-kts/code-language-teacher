class Crane {
    public int $moves = 0;

    public function unload(Ship $ship, Yard $yard, string $code): void {
        // Check before changing anything, so a refused move can't drop a container in the sea.
        if ($yard->has($code)) throw new RuntimeException("the yard already has $code");
        $container = $ship->takeOff($code); // throws if it isn't waiting to come off
        $yard->add($container);
        $this->moves += 1;
    }

    public function load(Ship $ship, Yard $yard, string $code): void {
        if ($ship->mode !== "load" || !in_array($code, $ship->remaining(), true)) throw new RuntimeException("{$ship->name} isn't waiting for $code");
        $container = $yard->take($code); // throws if the yard doesn't have it: nothing changed yet
        $ship->putOn($container);
        $this->moves += 1;
    }
}

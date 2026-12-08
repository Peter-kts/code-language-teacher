class Ship {
    public array $manifest;
    private array $cargo = []; // code => Container on board

    public function __construct(public string $name, public string $mode, array $manifest, array $cargo = []) {
        if ($mode !== "unload" && $mode !== "load") throw new InvalidArgumentException('mode must be "unload" or "load"');
        $this->manifest = $manifest; // PHP arrays are copied on assignment: the ship has its own
        foreach ($cargo as $container) $this->cargo[$container->code] = $container;
    }

    // Codes on the manifest still waiting to be moved, in manifest order.
    public function remaining(): array {
        $waiting = [];
        foreach ($this->manifest as $code) {
            $onBoard = isset($this->cargo[$code]);
            if ($this->mode === "unload" ? $onBoard : !$onBoard) $waiting[] = $code;
        }
        return $waiting;
    }

    public function done(): bool {
        return count($this->remaining()) === 0;
    }

    public function takeOff(string $code): Container {
        if ($this->mode !== "unload" || !in_array($code, $this->remaining(), true)) throw new RuntimeException("$code is not waiting to come off {$this->name}");
        $container = $this->cargo[$code];
        unset($this->cargo[$code]);
        return $container;
    }

    public function putOn(Container $container): void {
        if ($this->mode !== "load" || !in_array($container->code, $this->remaining(), true)) throw new RuntimeException("{$container->code} is not waiting to go onto {$this->name}");
        $this->cargo[$container->code] = $container;
    }
}

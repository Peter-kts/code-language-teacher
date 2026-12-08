// Containers waiting on land, by code, so finding one is a quick array lookup.
class Yard {
    private array $containers = []; // code => Container

    public function add(Container $container): void {
        if (isset($this->containers[$container->code])) throw new RuntimeException("{$container->code} is already in the yard");
        $this->containers[$container->code] = $container;
    }

    public function take(string $code): Container {
        if (!isset($this->containers[$code])) throw new RuntimeException("$code is not in the yard");
        $container = $this->containers[$code];
        unset($this->containers[$code]);
        return $container;
    }

    public function has(string $code): bool {
        return isset($this->containers[$code]);
    }

    public function codes(): array {
        $codes = array_map('strval', array_keys($this->containers));
        sort($codes);
        return $codes;
    }
}

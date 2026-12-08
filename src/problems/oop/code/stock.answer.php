<?php
class Warehouse {
    private array $stock = []; // item => count

    public function add(string $item, int $count): void {
        if ($count <= 0) throw new InvalidArgumentException("count must be more than 0");
        $this->stock[$item] = $this->count($item) + $count;
    }

    public function remove(string $item, int $count): void {
        if ($count > $this->count($item)) throw new RuntimeException("only {$this->count($item)} $item in stock");
        $left = $this->count($item) - $count;
        if ($left === 0) unset($this->stock[$item]);
        else $this->stock[$item] = $left;
    }

    public function count(string $item): int {
        return $this->stock[$item] ?? 0;
    }

    public function items(): array {
        $names = array_map('strval', array_keys($this->stock));
        sort($names);
        return $names;
    }
}

$w = new Warehouse();
$w->add("bolts", 10);
$w->add("nuts", 4);
$w->remove("nuts", 4);
print_r($w->items());
echo $w->count("bolts"), "\n";

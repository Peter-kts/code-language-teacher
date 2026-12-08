<?php
class Slot {
    public function __construct(public int $price, public int $count) {}
}

class VendingMachine {
    public array $slots = []; // item => Slot
    public int $balance = 0;

    public function stock(string $item, int $price, int $count): void {
        if (!isset($this->slots[$item])) $this->slots[$item] = new Slot($price, 0);
        $slot = $this->slots[$item];
        $slot->price = $price;
        $slot->count += $count;
    }

    public function insert(int $amount): void {
        if ($amount <= 0) throw new InvalidArgumentException("insert more than 0");
        $this->balance += $amount;
    }

    public function buy(string $item): int {
        $slot = $this->slots[$item] ?? null;
        if ($slot === null) throw new RuntimeException("no $item in this machine");
        if ($slot->count === 0) throw new RuntimeException("$item is sold out");
        if ($this->balance < $slot->price) throw new RuntimeException("$item costs {$slot->price}");
        $slot->count -= 1;
        $change = $this->balance - $slot->price;
        $this->balance = 0;
        return $change;
    }

    public function cancel(): int {
        $back = $this->balance;
        $this->balance = 0;
        return $back;
    }
}

$machine = new VendingMachine();
$machine->stock("chips", 150, 2);
$machine->insert(100);
$machine->insert(100);
echo $machine->buy("chips"), " ", $machine->slots["chips"]->count, "\n";

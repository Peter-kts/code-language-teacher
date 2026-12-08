<?php
class Line {
    public function __construct(public string $name, public int $price, public int $qty) {}

    public function cost(): int {
        $full = $this->price * $this->qty;
        return $this->qty >= 3 ? intdiv($full * 90, 100) : $full;
    }
}

class Cart {
    private array $items = []; // name => Line (a PHP array keeps the order keys were added)
    private ?int $coupon = null;

    public function add(string $name, int $price, int $qty = 1): void {
        if ($qty <= 0) throw new InvalidArgumentException("qty must be more than 0");
        if (isset($this->items[$name])) $this->items[$name]->qty += $qty;
        else $this->items[$name] = new Line($name, $price, $qty);
    }

    public function remove(string $name, int $qty = 1): void {
        $line = $this->items[$name] ?? null;
        if ($line === null || $line->qty < $qty) throw new RuntimeException("not that many $name in the cart");
        $line->qty -= $qty;
        if ($line->qty === 0) unset($this->items[$name]);
    }

    public function applyCoupon(int $percent): void {
        if ($this->coupon !== null) throw new RuntimeException("only one coupon per cart");
        $this->coupon = $percent;
    }

    public function total(): int {
        $total = 0;
        foreach ($this->items as $line) $total += $line->cost();
        if ($this->coupon !== null) $total = intdiv($total * (100 - $this->coupon), 100);
        return $total;
    }

    public function lines(): array {
        return array_map(fn($line) => [$line->name, $line->qty], array_values($this->items));
    }
}

$cart = new Cart();
$cart->add("apple", 50, 3);
$cart->add("bread", 300);
$cart->applyCoupon(20);
echo json_encode($cart->lines()), " ", $cart->total(), "\n";

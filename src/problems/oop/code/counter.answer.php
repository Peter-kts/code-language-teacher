<?php
class Counter {
    public int $count = 0;

    public function increment(): int {
        $this->count += 1;
        return $this->count;
    }

    public function add(int $n): int {
        $this->count += $n;
        return $this->count;
    }

    public function reset(): void {
        $this->count = 0;
    }
}

$clicks = new Counter();
$clicks->increment();
$clicks->increment();
$visits = new Counter();
$visits->add(5);
echo $clicks->increment(), " ", $visits->add(1), "\n";

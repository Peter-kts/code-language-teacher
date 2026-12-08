<?php
class ParkingLot {
    private array $spots = []; // plate => spot number

    public function __construct(public int $size) {}

    public function park(string $plate): int {
        if (isset($this->spots[$plate])) throw new RuntimeException("$plate is already parked");
        $taken = array_flip($this->spots); // spot number => plate, for quick lookups
        for ($spot = 1; $spot <= $this->size; $spot++) {
            if (!isset($taken[$spot])) {
                $this->spots[$plate] = $spot;
                return $spot;
            }
        }
        throw new RuntimeException("the lot is full");
    }

    public function leave(string $plate): int {
        if (!isset($this->spots[$plate])) throw new RuntimeException("$plate isn't here");
        $spot = $this->spots[$plate];
        unset($this->spots[$plate]);
        return $spot;
    }

    public function where(string $plate): ?int {
        return $this->spots[$plate] ?? null;
    }

    public function free(): int {
        return $this->size - count($this->spots);
    }
}

$lot = new ParkingLot(3);
$lot->park("AB-123");
$lot->park("CD-456");
$lot->leave("AB-123");
echo $lot->park("EF-789"), " ", $lot->free(), "\n";

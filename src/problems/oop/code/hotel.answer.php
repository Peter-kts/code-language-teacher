<?php
class Booking {
    public function __construct(
        public int $id,
        public string $guest,
        public int $room,
        public int $checkIn,
        public int $checkOut,
    ) {}

    public function covers(int $day): bool {
        return $this->checkIn <= $day && $day < $this->checkOut;
    }

    public function overlaps(int $checkIn, int $checkOut): bool {
        // Two stays clash when each one starts before the other ends.
        return $this->checkIn < $checkOut && $checkIn < $this->checkOut;
    }
}

class Hotel {
    private array $rooms;
    private array $bookings = []; // booking id => Booking
    private int $nextId = 1;

    public function __construct(array $rooms) {
        sort($rooms);
        $this->rooms = $rooms;
    }

    public function book(string $guest, int $room, int $checkIn, int $checkOut): int {
        if ($checkOut <= $checkIn) throw new InvalidArgumentException("checkOut must be after checkIn");
        if (!in_array($room, $this->rooms, true)) throw new InvalidArgumentException("there is no room $room");
        foreach ($this->bookings as $b) {
            if ($b->room === $room && $b->overlaps($checkIn, $checkOut)) throw new RuntimeException("room $room is already booked then");
        }
        $booking = new Booking($this->nextId, $guest, $room, $checkIn, $checkOut);
        $this->bookings[$booking->id] = $booking;
        $this->nextId += 1;
        return $booking->id;
    }

    public function cancel(int $bookingId): void {
        if (!isset($this->bookings[$bookingId])) throw new RuntimeException("no booking $bookingId");
        unset($this->bookings[$bookingId]);
    }

    public function freeRooms(int $day): array {
        $busy = [];
        foreach ($this->bookings as $b) {
            if ($b->covers($day)) $busy[] = $b->room;
        }
        return array_values(array_filter($this->rooms, fn($r) => !in_array($r, $busy, true)));
    }

    public function bookingsFor(string $guest): array {
        $rooms = [];
        foreach ($this->bookings as $b) {
            if ($b->guest === $guest) $rooms[] = $b->room;
        }
        return $rooms;
    }
}

$hotel = new Hotel([101, 102]);
$first = $hotel->book("Ada", 101, 1, 3);
$hotel->book("Grace", 102, 2, 4);
echo json_encode($hotel->freeRooms(2)), " ", json_encode($hotel->freeRooms(3)), "\n";

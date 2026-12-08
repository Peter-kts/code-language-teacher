<?php
class Shape {
    public function __construct(public string $name) {}

    public function area(): float {
        throw new LogicException("each shape gives its own area");
    }

    public function describe(): string {
        return "{$this->name} with area " . round($this->area(), 2);
    }
}

class Circle extends Shape {
    public function __construct(public float $radius) {
        parent::__construct("circle");
    }

    public function area(): float {
        return M_PI * $this->radius ** 2;
    }
}

class Rectangle extends Shape {
    public function __construct(public float $width, public float $height) {
        parent::__construct("rectangle");
    }

    public function area(): float {
        return $this->width * $this->height;
    }
}

class Square extends Rectangle {
    public function __construct(float $side) {
        parent::__construct($side, $side);
        $this->name = "square";
    }
}

$shapes = [new Circle(1), new Rectangle(3, 4), new Square(2)];
foreach ($shapes as $s) echo $s->describe(), "\n";

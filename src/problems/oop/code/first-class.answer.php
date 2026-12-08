<?php
class Dog {
    public string $name;

    public function __construct(string $name) {
        $this->name = $name;
    }

    public function speak(): string {
        return "{$this->name} says woof";
    }
}

$rex = new Dog("Rex");
$fido = new Dog("Fido");
echo $rex->speak(), "\n";
echo $fido->speak(), "\n";

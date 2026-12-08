<?php
// One box: just data (a code and a weight), so a very small class.
class Container {
    public function __construct($code, $weight) {}
}

// Where containers wait on land.
class Yard {
    public function add($container) {}
    public function take($code) {}
}

// Comes in either to unload or to load. Its manifest is an array of container codes.
class Ship {
    public function __construct($name, $mode, $manifest, $cargo = []) {}
    public function takeOff($code) {}
    public function putOn($container) {}
    public function remaining() {}
}

// Moves one container at a time between a ship and the yard.
class Crane {
    public function unload($ship, $yard, $code) {}
    public function load($ship, $yard, $code) {}
}

// The boss: ships arrive, get worked by the crane, and depart.
class Port {
    public function arrive($ship) {}
    public function process($name) {}
    public function depart($name) {}
}

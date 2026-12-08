<?php
// Shapes: Inheritance. Write it from scratch.
//
// Write four classes:
//   new Shape($name)               keeps $shape->name
//     area()                       a plain Shape has no area: throw an exception
//     describe()                   "<name> with area <area rounded to 2 places>", using $this->area()
//                                  (round($x, 2) rounds to 2 places)
//   new Circle($radius)            extends Shape, named "circle"; keeps $circle->radius;
//                                  area is M_PI x radius squared
//   new Rectangle($width, $height) extends Shape, named "rectangle"; keeps width and height;
//                                  area is width x height
//   new Square($side)              extends Rectangle with both sides equal, named "square"
//
// Need the shape of a class? The syntax box in the description shows it, and the
// glossary has a "Classes and objects" section.



// Try it: once all four classes are written, select these lines and press Ctrl+/ to switch them on.
// foreach ([new Circle(1), new Rectangle(3, 4), new Square(2)] as $s) {
//     echo $s->describe(), "\n";
// }

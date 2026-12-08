<?php
// Objects Inside Objects. Write it from scratch.
//
// Write two classes:
//   new Container($code, $weight)   keeps $container->code (like "C1") and $container->weight
//   new Truck($capacity)            keeps $truck->capacity and $truck->containers, an array of the
//                                   Container objects on board (empty at first)
//     totalWeight()                 the weights of every container on board, added up
//     load($container)              if it fits (the total stays within capacity), adds it and
//                                   returns true; otherwise changes nothing and returns false
//     codes()                       the codes on board, in the order they were loaded
//
// Need the shape of a class? The syntax box in the description shows it, and the
// glossary has a "Classes and objects" section.



// Try it: once both classes are written, select these lines and press Ctrl+/ to switch them on.
// $truck = new Truck(25);
// $truck->load(new Container("C1", 10));
// $truck->load(new Container("C2", 12));
// $truck->load(new Container("C3", 8));
// echo implode(", ", $truck->codes()), " ", $truck->totalWeight(), "\n";

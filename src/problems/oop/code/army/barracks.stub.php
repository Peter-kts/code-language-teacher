// Army 3: The Barracks. Write the Barracks class from scratch (the units are above).
//
//   Barracks::COSTS        the price list, a const on the class: archer 50, footman 60, cavalry 100 gold
//   new Barracks($gold)    keeps $barracks->gold and $barracks->units (the units it has trained)
//   train($kind, $name)    makes a unit of that kind ("archer", "footman" or "cavalry") with
//                          that name, pays for it, keeps it in units and returns it.
//                          Throw an exception for an unknown kind, or if there isn't enough gold;
//                          a refused order changes nothing.
//   roster()               the names of the units, in the order they were trained
//   count($kind)           how many units of that kind it has trained
//
// Need the shape of a class? The syntax box in the description shows it, and the
// glossary has a "Classes and objects" section.

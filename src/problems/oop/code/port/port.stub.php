// Write the Port class from scratch (everything else is above):
//   new Port()       has $port->yard (a Yard), $port->crane (a Crane), the ships docked now
//                    (by name) and $port->log, an array of lines
//   arrive($ship)    docks it and logs "<name> arrived to <mode>".
//                    Throw an exception if a ship with that name is already docked.
//   process($name)   has the crane move every container still waiting on that ship, logging
//                    "unloaded C1 from Atlas" or "loaded C1 onto Atlas" for each; returns how
//                    many moved. Check first: throw without moving anything if any can't move,
//                    or if no ship with that name is docked.
//   depart($name)    throw an exception if the ship still has work; otherwise undock it and
//                    log "<name> departed"
//   docked()         the names of the docked ships, A to Z
//
// Need the shape of a class? The syntax box in the description shows it, and the
// glossary has a "Classes and objects" section.

// Write the Ship class from scratch (Container is above):
//   new Ship($name, $mode, $manifest, $cargo = [])
//       keeps $ship->name, $ship->mode and $ship->manifest.
//       $mode is "unload" or "load": throw an exception for anything else.
//       $manifest is an array of container codes: keep a copy of your own.
//       $cargo is the array of Container objects on board when it arrives.
//   remaining()          the manifest codes still waiting, in manifest order: for an unloading
//                        ship the ones still on board, for a loading ship the ones not on yet
//   done()               true when nothing is waiting
//   takeOff($code)       unloading ships only: removes that container and returns it.
//                        Throw an exception if it isn't waiting to come off.
//   putOn($container)    loading ships only: puts it on board.
//                        Throw an exception if it isn't waiting to go on.
//
// Need the shape of a class? The syntax box in the description shows it, and the
// glossary has a "Classes and objects" section.

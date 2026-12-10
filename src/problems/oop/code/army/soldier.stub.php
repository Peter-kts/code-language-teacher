// Army 1: A Soldier. Write it from scratch.
//
// Write a class named Soldier:
//   new Soldier($name, $hp, $attack)   keeps $soldier->name, ->hp, ->attack, and
//                                      ->maxHp (the hp it started with)
//   isAlive()                          true while hp is more than 0
//   takeDamage($amount)                lowers hp, but never below 0; returns the new hp.
//                                      Throw an exception if $amount is negative.
//   heal($amount)                      raises hp, but never above maxHp; returns the new hp.
//                                      Throw an exception if the soldier has fallen (hp 0).
//   strike($other)                     the other soldier takes this soldier's attack as damage;
//                                      returns the other's new hp. Throw an exception if either
//                                      soldier has already fallen.
//
// Need the shape of a class? The syntax box in the description shows it, and the
// glossary has a "Classes and objects" section.

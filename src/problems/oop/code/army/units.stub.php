// Army 2: Archer, Footman, Cavalry. Write them from scratch.
//
// Write a parent class and three kinds of unit:
//   new Unit($name, $kind, $hp, $attack)  keeps name, kind, hp, attack and maxHp (the starting hp)
//     isAlive()                           true while hp is more than 0
//     describe()                          "<name> the <kind>, <hp>/<maxHp> hp", like "Ada the archer, 30/30 hp"
//     takeDamage($amount)                 lowers hp, never below 0; returns the new hp (exception if negative)
//     strike($target)                     the target takes this unit's attack as damage; returns its new hp.
//                                         Throw an exception if either unit has already fallen.
//   new Archer($name)    a Unit: kind "archer", hp 30, attack 8, and $archer->range is 3
//   new Footman($name)   a Unit: kind "footman", hp 50, attack 6. Its shield halves every hit it
//                        takes, rounded down: 9 damage costs it 4 hp.
//   new Cavalry($name)   a Unit: kind "cavalry", hp 40, attack 7. Its first strike is a charge that
//                        does double damage; every strike after that is normal.
//
// Need the shape of a class? The syntax box in the description shows it, and the
// glossary has a "Classes and objects" section.

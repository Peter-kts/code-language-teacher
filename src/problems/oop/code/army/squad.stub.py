# Army 5: Squads. Write the Squad class from scratch (the units are above).
#
#   Squad(name)       keeps squad.name and squad.units, in the order they joined
#   add(unit)         adds a unit and returns how many units the squad has.
#                     Raise a ValueError if that unit is already in the squad, or has fallen.
#   alive()           the names of the living units, in order
#   front()           the first living unit, or None if everyone has fallen
#   strength()        the attack of the living units, added up
#   defeated()        True when no unit is left alive
#   attack(enemy)     every living unit, in order, strikes the enemy squad's front unit.
#                     When the front unit falls, the next one becomes the front. Stop once the
#                     enemy is defeated. Returns how many enemy units fell in this attack.
#
# Need the shape of a class? The syntax box in the description shows it, and the
# glossary has a "Classes and objects" section.

# Army 1: A Soldier. Write it from scratch.
#
# Write a class named Soldier:
#   Soldier(name, hp, attack)   keeps soldier.name, soldier.hp, soldier.attack, and
#                               soldier.max_hp (the hp it started with)
#   is_alive()                  True while hp is more than 0
#   take_damage(amount)         lowers hp, but never below 0; returns the new hp.
#                               Raise a ValueError if amount is negative.
#   heal(amount)                raises hp, but never above max_hp; returns the new hp.
#                               Raise a ValueError if the soldier has fallen (hp 0).
#   strike(other)               the other soldier takes this soldier's attack as damage;
#                               returns the other's new hp. Raise a ValueError if either
#                               soldier has already fallen.
#
# Need the shape of a class? The syntax box in the description shows it, and the
# glossary has a "Classes and objects" section.

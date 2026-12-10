# Army 6: The Battle. Write the Battle class from scratch (the units and Squad are above).
#
#   Battle(attacker, defender)  two squads; keeps battle.rounds (0 at first) and battle.log (a list).
#                               Raise a ValueError if both are the same squad, or either is
#                               already defeated.
#   fight(max_rounds=20)        fights round after round. In each round the attacker attacks
#                               first; if the defender is still standing, it attacks back.
#                               After each round, note it in the log like "round 1: Red 2, Blue 1"
#                               (each squad's name and how many units it has alive).
#                               Return the winning squad's name as soon as one squad is
#                               defeated, or "draw" if max_rounds pass with both standing.
#                               A battle that has a winner can't be fought again (ValueError);
#                               after a draw, fight again for more rounds (rounds keeps counting).
#
# Need the shape of a class? The syntax box in the description shows it, and the
# glossary has a "Classes and objects" section.

// Army 6: The Battle. Write the Battle class from scratch (the units and Squad are above).
//
//   new Battle($attacker, $defender)  two squads; keeps ->rounds (0 at first) and ->log (an array).
//                                     Throw an exception if both are the same squad, or either is
//                                     already defeated.
//   fight($maxRounds = 20)            fights round after round. In each round the attacker attacks
//                                     first; if the defender is still standing, it attacks back.
//                                     After each round, note it in the log like "round 1: Red 2, Blue 1"
//                                     (each squad's name and how many units it has alive).
//                                     Return the winning squad's name as soon as one squad is
//                                     defeated, or "draw" if $maxRounds pass with both standing.
//                                     A battle that has a winner can't be fought again (exception);
//                                     after a draw, fight again for more rounds (rounds keeps counting).
//
// Need the shape of a class? The syntax box in the description shows it, and the
// glossary has a "Classes and objects" section.

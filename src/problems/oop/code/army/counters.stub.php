// Army 4: Counters. Change the classes above and write Spearman from scratch.
//
//   new Spearman($name)       a Unit: kind "spearman", hp 45, attack 5
//   bonusAgainst($target)     on every unit: how many times its damage is multiplied
//                             against that target. 1 unless the unit is a counter:
//                               Cavalry  x2 against an Archer     (riders run archers down)
//                               Spearman x3 against a Cavalry     (long spears stop a horse)
//                               Archer   x2 against a Spearman    (spearmen wear no armor)
//   strike($target)           now does the strike's power (with the cavalry's charge)
//                             times bonusAgainst($target). A Footman's shield still halves it.

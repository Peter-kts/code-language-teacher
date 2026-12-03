# Write the Port class from scratch (everything else is above):
#   Port()          has port.yard (a Yard), port.crane (a Crane), the ships docked now
#                   (by name) and port.log, a list of lines
#   arrive(ship)    docks it and logs "<name> arrived to <mode>".
#                   Raise a ValueError if a ship with that name is already docked.
#   process(name)   has the crane move every container still waiting on that ship, logging
#                   "unloaded C1 from Atlas" or "loaded C1 onto Atlas" for each; returns how
#                   many moved. Check first: raise without moving anything if any can't move,
#                   or if no ship with that name is docked.
#   depart(name)    raise a ValueError if the ship still has work; otherwise undock it and
#                   log "<name> departed"
#   docked()        the names of the docked ships, A to Z
#
# Need the shape of a class? The syntax box in the description shows it, and the
# glossary has a "Classes and objects" section.




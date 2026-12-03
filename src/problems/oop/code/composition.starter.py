# Objects Inside Objects. Write it from scratch.
#
# Write two classes:
#   Container(code, weight)   keeps container.code (like "C1") and container.weight
#   Truck(capacity)           keeps truck.capacity and truck.containers, a list of the
#                             Container objects on board (empty at first)
#     total_weight()          the weights of every container on board, added up
#     load(container)         if it fits (the total stays within capacity), adds it and
#                             returns True; otherwise changes nothing and returns False
#     codes()                 the codes on board, in the order they were loaded
#
# Need the shape of a class? The syntax box in the description shows it, and the
# glossary has a "Classes and objects" section.




# Try it: once both classes are written, select these lines and press Ctrl+/ to switch them on.
# truck = Truck(25)
# truck.load(Container("C1", 10))
# truck.load(Container("C2", 12))
# truck.load(Container("C3", 8))
# print(truck.codes(), truck.total_weight())

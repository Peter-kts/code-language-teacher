# Warehouse Stock. Write it from scratch.
#
# Write a class named Warehouse:
#   Warehouse()          an empty store of items by name, with counts
#   add(item, count)     adds stock. Raise a ValueError unless count is more than 0.
#   remove(item, count)  takes stock away. Raise a ValueError if there aren't that many,
#                        and change nothing. An item that reaches 0 is gone from the stock.
#   count(item)          how many of item are in stock (0 if none)
#   items()              the items in stock, A to Z
#
# Need the shape of a class? The syntax box in the description shows it, and the
# glossary has a "Classes and objects" section.




# Try it: once Warehouse is written, select these lines and press Ctrl+/ to switch them on.
# w = Warehouse()
# w.add("bolts", 10)
# w.add("nuts", 4)
# w.remove("nuts", 4)
# print(w.items(), w.count("bolts"))

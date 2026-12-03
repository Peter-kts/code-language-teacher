# Write the Ship class from scratch (Container is above):
#   Ship(name, mode, manifest, cargo=None)
#       keeps ship.name, ship.mode and ship.manifest.
#       mode is "unload" or "load": raise a ValueError for anything else.
#       manifest is a list of container codes: keep a copy of your own.
#       cargo is the list of Container objects on board when it arrives (none if None).
#   remaining()        the manifest codes still waiting, in manifest order: for an unloading
#                      ship the ones still on board, for a loading ship the ones not on yet
#   done()             True when nothing is waiting
#   take_off(code)     unloading ships only: removes that container and returns it.
#                      Raise a ValueError if it isn't waiting to come off.
#   put_on(container)  loading ships only: puts it on board.
#                      Raise a ValueError if it isn't waiting to go on.
#
# Need the shape of a class? The syntax box in the description shows it, and the
# glossary has a "Classes and objects" section.




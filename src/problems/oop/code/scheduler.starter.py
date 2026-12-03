# add(name, priority): adds a task. Raise a ValueError if a task with that name is waiting.
# next_task() -> the name of the waiting task with the highest priority (a bigger number goes
#   first; between equal priorities, the one added first), and takes it off the list.
#   None when nothing is waiting.
# peek() -> the name next_task would give, without taking it off. None when empty.
# size() -> how many tasks are waiting.
#
# Write the TaskScheduler class from scratch. Need the shape of a class? The syntax box in the
# description shows it, and the glossary has a "Classes and objects" section.

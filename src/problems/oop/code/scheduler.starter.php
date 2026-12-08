<?php
// add($name, $priority): adds a task. Throw an exception if a task with that name is waiting.
// nextTask() -> the name of the waiting task with the highest priority (a bigger number goes
//   first; between equal priorities, the one added first), and takes it off the list.
//   null when nothing is waiting.
// peek() -> the name nextTask would give, without taking it off. null when empty.
// size() -> how many tasks are waiting.
//
// Write the TaskScheduler class from scratch. Need the shape of a class? The syntax box in the
// description shows it, and the glossary has a "Classes and objects" section.

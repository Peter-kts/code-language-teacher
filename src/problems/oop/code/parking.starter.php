<?php
// Parking Lot. Write it from scratch.
//
// Write a class named ParkingLot:
//   new ParkingLot($size)   a lot with spots numbered 1 to $size
//   park($plate)            puts the car in the lowest-numbered free spot and returns that number.
//                           Throw an exception if the lot is full or the car is already parked.
//   leave($plate)           frees the car's spot and returns its number.
//                           Throw an exception if the car isn't here.
//   where($plate)           the car's spot number, or null if it isn't here
//   free()                  how many spots are free
//
// Need the shape of a class? The syntax box in the description shows it, and the
// glossary has a "Classes and objects" section.



// Try it: once ParkingLot is written, select these lines and press Ctrl+/ to switch them on.
// $lot = new ParkingLot(3);
// $lot->park("AB-123");
// $lot->park("CD-456");
// $lot->leave("AB-123");
// echo $lot->park("EF-789"), " ", $lot->free(), "\n";

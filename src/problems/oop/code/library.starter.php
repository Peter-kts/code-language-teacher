<?php
// Library Checkout. Write it from scratch.
//
// Write two classes:
//   new Book($title, $author)   keeps $book->title, $book->author and $book->checkedOut (false at first)
//   new Library()               holds the books
//     add($book)                puts a Book in the library
//     checkout($title)          lends it out. Throw an exception if there's no such book,
//                               or if it's already out.
//     returnBook($title)        brings it back. Throw an exception if it isn't out.
//     available()               the titles that are in and not checked out, A to Z
//
// Need the shape of a class? The syntax box in the description shows it, and the
// glossary has a "Classes and objects" section.



// Try it: once both classes are written, select these lines and press Ctrl+/ to switch them on.
// $library = new Library();
// $library->add(new Book("Dune", "Frank Herbert"));
// $library->add(new Book("Emma", "Jane Austen"));
// $library->checkout("Dune");
// print_r($library->available());

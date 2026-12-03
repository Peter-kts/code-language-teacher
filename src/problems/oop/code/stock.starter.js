// Warehouse Stock. Write it from scratch.
//
// Write a class named Warehouse:
//   new Warehouse()      an empty store of items by name, with counts
//   add(item, count)     adds stock. Throw an Error unless count is more than 0.
//   remove(item, count)  takes stock away. Throw an Error if there aren't that many,
//                        and change nothing. An item that reaches 0 is gone from the stock.
//   count(item)          how many of item are in stock (0 if none)
//   items()              the items in stock, A to Z
//
// Need the shape of a class? The syntax box in the description shows it, and the
// glossary has a "Classes and objects" section.



// Try it: once Warehouse is written, select these lines and press Ctrl+/ to switch them on.
// const w = new Warehouse()
// w.add("bolts", 10)
// w.add("nuts", 4)
// w.remove("nuts", 4)
// console.log(w.items(), w.count("bolts"))

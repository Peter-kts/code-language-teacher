# Library Checkout. Write it from scratch.
#
# Write two classes:
#   Book(title, author)   keeps book.title, book.author and book.checked_out (False at first)
#   Library()             holds the books
#     add(book)           puts a Book in the library
#     checkout(title)     lends it out. Raise a KeyError if there's no such book,
#                         and a ValueError if it's already out.
#     return_book(title)  brings it back. Raise a ValueError if it isn't out.
#     available()         the titles that are in and not checked out, A to Z
#
# Need the shape of a class? The syntax box in the description shows it, and the
# glossary has a "Classes and objects" section.




# Try it: once both classes are written, select these lines and press Ctrl+/ to switch them on.
# library = Library()
# library.add(Book("Dune", "Frank Herbert"))
# library.add(Book("Emma", "Jane Austen"))
# library.checkout("Dune")
# print(library.available())

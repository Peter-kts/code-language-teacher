# Shapes: Inheritance. Write it from scratch.
#
# Write four classes (import math for math.pi):
#   Shape(name)              keeps shape.name
#     area()                 a plain Shape has no area: raise NotImplementedError
#     describe()             "<name> with area <area rounded to 2 places>", using self.area()
#   Circle(radius)           a Shape named "circle"; keeps circle.radius; area is pi x radius squared
#   Rectangle(width, height) a Shape named "rectangle"; keeps width and height; area is width x height
#   Square(side)             a Rectangle with both sides equal, named "square"
#
# Need the shape of a class? The syntax box in the description shows it, and the
# glossary has a "Classes and objects" section.




# Try it: once all four classes are written, select these lines and press Ctrl+/ to switch them on.
# for s in [Circle(1), Rectangle(3, 4), Square(2)]:
#     print(s.describe())

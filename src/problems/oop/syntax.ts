import type { SyntaxSnippet } from '../problems'

// A short syntax example for each object problem, shown under its description: the shape of
// the code the lesson needs, on a different example (cats, carts, clinics...), so it teaches the
// syntax without giving away the answer. Every language for every problem.

// PHP's title and code are filled in from PHP_SYNTAX, at the bottom.
const snip = (python: string, javascript: string, pyCode: string, jsCode: string): SyntaxSnippet => ({
  title: { python, javascript, php: '' },
  code: { python: pyCode.trim(), javascript: jsCode.trim(), php: '' },
})

const BASE: Record<string, SyntaxSnippet> = {
  'oop-first-class': snip(
    'Syntax for a Python class',
    'Syntax for a JavaScript class',
    `
class Cat:                        # class Name: starts the blueprint
    def __init__(self, name):     # runs on Cat("Tom"); self is the new cat
        self.name = name          # save data on this cat

    def greet(self):              # a method: a function inside the class
        return "hi, I'm " + self.name


tom = Cat("Tom")                  # make an object (no "new" in Python)
print(tom.name)                   # read its data with a dot
print(tom.greet())                # call a method with a dot (self is filled in for you)
`,
    `
class Cat {                       // class Name { starts the blueprint
  constructor(name) {             // runs on new Cat("Tom"); this is the new cat
    this.name = name              // save data on this cat
  }

  greet() {                       // a method: no "function" keyword inside a class
    return "hi, I'm " + this.name
  }
}

const tom = new Cat("Tom")        // make an object with new
console.log(tom.name)             // read its data with a dot
console.log(tom.greet())          // call a method with a dot
`,
  ),
  'oop-counter': snip(
    'Syntax for a method that changes the object',
    'Syntax for a method that changes the object',
    `
class Score:
    def __init__(self):
        self.points = 0           # every new Score starts at 0

    def win(self, n):
        self.points += n          # change this object's data...
        return self.points        # ...and hand back the new value


s = Score()
s.win(3)                          # s.points is now 3, and stays 3
s.win(2)                          # returns 5
`,
    `
class Score {
  constructor() {
    this.points = 0               // every new Score starts at 0
  }

  win(n) {
    this.points += n              // change this object's data...
    return this.points            // ...and hand back the new value
  }
}

const s = new Score()
s.win(3)                          // s.points is now 3, and stays 3
s.win(2)                          // returns 5
`,
  ),
  'oop-shared-manifest': snip(
    'Syntax: data on the class vs data on each object',
    'Syntax: data on the class vs data on each object',
    `
class Box:
    shared = []                   # in the class body: ONE list for every Box

    def __init__(self):
        self.own = []             # in __init__: a new list for each Box


a = Box()
b = Box()
print(a.shared is b.shared)       # True: the same list
print(a.own is b.own)             # False: two lists
`,
    `
class Box {
  static shared = []              // static: ONE array, on the class (Box.shared)
  own = []                        // a class field: a new array for each Box

  constructor() {
    this.alsoOwn = []             // same as a field: made for each Box
  }
}

const a = new Box()
const b = new Box()
console.log(a.own === b.own)      // false: two arrays
`,
  ),
  'oop-fix-manifest': snip(
    'Syntax for giving each object its own list',
    'Syntax for giving each object its own array',
    `
class Bag:
    def __init__(self, owner):
        self.owner = owner
        self.items = []           # made fresh every time a Bag is made

    def put(self, item):
        self.items.append(item)   # self.items: this bag's own list
`,
    `
class Bag {
  constructor(owner) {
    this.owner = owner
    this.items = []               // made fresh every time a Bag is made
  }

  put(item) {
    this.items.push(item)         // this.items: this bag's own array
  }
}
`,
  ),
  'oop-class-data': snip(
    'Syntax for data shared by the whole class',
    'Syntax for static (class-wide) data',
    `
class Player:
    joined = 0                    # on the class: one number for all players

    def __init__(self, name):
        self.name = name
        Player.joined += 1        # change it through the class name
        self.id = Player.joined   # copy the current value onto this player
        # self.joined += 1 would NOT work: it makes a separate copy on this player


Player("Ada")
print(Player.joined)              # 1
`,
    `
class Player {
  static joined = 0               // static: lives on the class, as Player.joined

  constructor(name) {
    this.name = name
    Player.joined += 1            // reach it through the class name
    this.id = Player.joined       // copy the current value onto this player
  }
}

new Player("Ada")
console.log(Player.joined)        // 1
`,
  ),
  'oop-composition': snip(
    'Syntax for an object that holds other objects',
    'Syntax for an object that holds other objects',
    `
class Egg:
    def __init__(self, size):
        self.size = size


class Carton:
    def __init__(self, room):
        self.room = room
        self.eggs = []                         # will hold Egg objects

    def add(self, egg):
        self.eggs.append(egg)                  # store the object itself

    def sizes(self):
        return [e.size for e in self.eggs]     # ask each egg for its data


box = Carton(6)
box.add(Egg("L"))
print(box.sizes())                             # ['L']
`,
    `
class Egg {
  constructor(size) {
    this.size = size
  }
}

class Carton {
  constructor(room) {
    this.room = room
    this.eggs = []                             // will hold Egg objects
  }

  add(egg) {
    this.eggs.push(egg)                        // store the object itself
  }

  sizes() {
    return this.eggs.map((e) => e.size)        // ask each egg for its data
  }
}

const box = new Carton(6)
box.add(new Egg("L"))
console.log(box.sizes())                       // ["L"]
`,
  ),
  'oop-printing': snip(
    'Syntax for __repr__ and __eq__',
    'Syntax for toString() and an equals method',
    `
class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __repr__(self):                     # what print(p) shows
        return f"Point({self.x}, {self.y})"

    def __eq__(self, other):                # what p == q means
        return isinstance(other, Point) and self.x == other.x and self.y == other.y


print(Point(1, 2))                          # Point(1, 2)
print(Point(1, 2) == Point(1, 2))           # True ("is" is still False: two objects)
`,
    `
class Point {
  constructor(x, y) {
    this.x = x
    this.y = y
  }

  toString() {                              // used by \`\${p}\` and String(p)
    return \`Point(\${this.x}, \${this.y})\`
  }

  equals(other) {                           // === can't be changed, so write a method
    return other instanceof Point && this.x === other.x && this.y === other.y
  }
}

console.log(\`\${new Point(1, 2)}\`)          // Point(1, 2)
console.log(new Point(1, 2).equals(new Point(1, 2)))   // true
`,
  ),
  'oop-bank-account': snip(
    'Syntax for refusing bad input with raise',
    'Syntax for refusing bad input with throw',
    `
class Thermostat:
    def __init__(self, temp=20):          # temp is 20 unless you pass one
        self.temp = temp

    def set(self, degrees):
        if degrees < 5 or degrees > 30:      # check first...
            raise ValueError("out of range")  # ...stop here: nothing has changed
        self.temp = degrees                    # ...then change
        return self.temp
`,
    `
class Thermostat {
  constructor(temp = 20) {                // temp is 20 unless you pass one
    this.temp = temp
  }

  set(degrees) {
    if (degrees < 5 || degrees > 30) {    // check first...
      throw new Error("out of range")     // ...stop here: nothing has changed
    }
    this.temp = degrees                   // ...then change
    return this.temp
  }
}
`,
  ),
  'oop-library': snip(
    'Syntax for one class looking after objects of another',
    'Syntax for one class looking after objects of another',
    `
class Song:
    def __init__(self, title):
        self.title = title
        self.playing = False


class Playlist:
    def __init__(self):
        self.songs = {}                    # title -> Song

    def add(self, song):
        self.songs[song.title] = song

    def play(self, title):
        if title not in self.songs:
            raise KeyError(title)          # KeyError: no such key
        self.songs[title].playing = True   # change the Song object it holds
`,
    `
class Song {
  constructor(title) {
    this.title = title
    this.playing = false
  }
}

class Playlist {
  constructor() {
    this.songs = new Map()                 // title -> Song
  }

  add(song) {
    this.songs.set(song.title, song)
  }

  play(title) {
    if (!this.songs.has(title)) throw new Error(\`no song \${title}\`)
    this.songs.get(title).playing = true   // change the Song object it holds
  }
}
`,
  ),
  'oop-parking-lot': snip(
    'Syntax for a dict inside an object',
    'Syntax for a Map inside an object',
    `
class Cloakroom:
    def __init__(self, hooks):
        self.hooks = hooks
        self.coats = {}                 # owner -> hook number

    def hang(self, owner, hook):
        self.coats[owner] = hook        # add (or replace)

    def take(self, owner):
        return self.coats.pop(owner)    # remove and hand back (KeyError if missing)

    def find(self, owner):
        return self.coats.get(owner)    # None when it isn't there

    def free(self):
        return self.hooks - len(self.coats)
`,
    `
class Cloakroom {
  constructor(hooks) {
    this.hooks = hooks
    this.coats = new Map()              // owner -> hook number
  }

  hang(owner, hook) {
    this.coats.set(owner, hook)         // add (or replace)
  }

  find(owner) {
    return this.coats.get(owner) ?? null   // null when it isn't there
  }

  take(owner) {
    const hook = this.coats.get(owner)
    this.coats.delete(owner)            // remove it
    return hook
  }

  free() {
    return this.hooks - this.coats.size
  }
}
`,
  ),
  'oop-warehouse': snip(
    'Syntax for methods that use each other',
    'Syntax for methods that use each other',
    `
class Pantry:
    def __init__(self):
        self.jars = {}                        # name -> how many

    def count(self, name):
        return self.jars.get(name, 0)         # 0 if it was never added

    def use(self, name):
        if self.count(name) == 0:             # one method calling another: self.count(...)
            raise ValueError(f"no {name} left")
        self.jars[name] -= 1
        if self.jars[name] == 0:
            del self.jars[name]               # remove the key entirely

    def names(self):
        return sorted(self.jars)              # the keys, A to Z
`,
    `
class Pantry {
  constructor() {
    this.jars = new Map()                     // name -> how many
  }

  count(name) {
    return this.jars.get(name) ?? 0           // 0 if it was never added
  }

  use(name) {
    if (this.count(name) === 0) {             // one method calling another: this.count(...)
      throw new Error(\`no \${name} left\`)
    }
    this.jars.set(name, this.jars.get(name) - 1)
    if (this.jars.get(name) === 0) this.jars.delete(name)   // remove the key entirely
  }

  names() {
    return [...this.jars.keys()].sort()       // the keys, A to Z
  }
}
`,
  ),
  'oop-shapes': snip(
    'Syntax for inheritance: class Child(Parent) and super()',
    'Syntax for inheritance: extends and super()',
    `
class Animal:
    def __init__(self, name):
        self.name = name

    def sound(self):
        raise NotImplementedError("each animal has its own")

    def speak(self):
        return f"{self.name}: {self.sound()}"   # calls the child's sound()


class Duck(Animal):                     # a Duck is a kind of Animal
    def __init__(self):
        super().__init__("duck")        # let Animal set things up first

    def sound(self):                    # override: Duck's own version
        return "quack"


print(Duck().speak())                   # duck: quack
`,
    `
class Animal {
  constructor(name) {
    this.name = name
  }

  sound() {
    throw new Error("each animal has its own")
  }

  speak() {
    return \`\${this.name}: \${this.sound()}\`   // calls the child's sound()
  }
}

class Duck extends Animal {             // a Duck is a kind of Animal
  constructor() {
    super("duck")                       // let Animal set things up (before using this)
  }

  sound() {                             // override: Duck's own version
    return "quack"
  }
}

console.log(new Duck().speak())         // duck: quack
`,
  ),
  'oop-hotel': snip(
    'Syntax for a manager class that hands out ids',
    'Syntax for a manager class that hands out ids',
    `
class Clinic:
    def __init__(self, doctors):
        self.doctors = list(doctors)
        self.next_id = 1                  # ids 1, 2, 3...
        self.visits = {}                  # id -> (patient, doctor, day)

    def book(self, patient, doctor, day):
        if doctor not in self.doctors:
            raise ValueError("no such doctor")
        visit_id = self.next_id
        self.next_id += 1
        self.visits[visit_id] = (patient, doctor, day)
        return visit_id

    def cancel(self, visit_id):
        del self.visits[visit_id]         # KeyError if the id is unknown
`,
    `
class Clinic {
  constructor(doctors) {
    this.doctors = [...doctors]
    this.nextId = 1                       // ids 1, 2, 3...
    this.visits = new Map()               // id -> { patient, doctor, day }
  }

  book(patient, doctor, day) {
    if (!this.doctors.includes(doctor)) throw new Error("no such doctor")
    const id = this.nextId++
    this.visits.set(id, { patient, doctor, day })
    return id
  }

  cancel(id) {
    if (!this.visits.delete(id)) throw new Error(\`no visit \${id}\`)   // delete says false if missing
  }
}
`,
  ),
  'oop-vending': snip(
    'Syntax for state that changes only after every check passes',
    'Syntax for state that changes only after every check passes',
    `
class Arcade:
    def __init__(self):
        self.credits = 0
        self.games = {}                      # name -> cost

    def insert(self, coins):
        if coins <= 0:
            raise ValueError("insert a positive amount")
        self.credits += coins

    def play(self, game):
        if game not in self.games:
            raise KeyError(game)
        cost = self.games[game]
        if self.credits < cost:
            raise ValueError("not enough credits")   # nothing has changed yet
        self.credits -= cost                          # every check passed: now change
`,
    `
class Arcade {
  constructor() {
    this.credits = 0
    this.games = new Map()                   // name -> cost
  }

  insert(coins) {
    if (coins <= 0) throw new Error("insert a positive amount")
    this.credits += coins
  }

  play(game) {
    if (!this.games.has(game)) throw new Error(\`no game \${game}\`)
    const cost = this.games.get(game)
    if (this.credits < cost) throw new Error("not enough credits")   // nothing has changed yet
    this.credits -= cost                                              // every check passed: now change
  }
}
`,
  ),
  'oop-cart': snip(
    'Syntax for a small helper class and default arguments',
    'Syntax for a small helper class and default arguments',
    `
class Line:
    def __init__(self, name, price, qty):
        self.name = name
        self.price = price
        self.qty = qty

    def cost(self):
        return self.price * self.qty


class Order:
    def __init__(self):
        self.lines = {}                       # name -> Line; dicts keep the order you added

    def add(self, name, price, qty=1):        # qty is 1 unless the caller gives one
        if name in self.lines:
            self.lines[name].qty += qty
        else:
            self.lines[name] = Line(name, price, qty)

    def total(self):
        return sum(line.cost() for line in self.lines.values())


# Whole cents, rounded down: 15% off 999 is 999 * 85 // 100
`,
    `
class Line {
  constructor(name, price, qty) {
    this.name = name
    this.price = price
    this.qty = qty
  }

  cost() {
    return this.price * this.qty
  }
}

class Order {
  constructor() {
    this.lines = new Map()                    // name -> Line; a Map keeps the order you added
  }

  add(name, price, qty = 1) {                 // qty is 1 unless the caller gives one
    if (this.lines.has(name)) this.lines.get(name).qty += qty
    else this.lines.set(name, new Line(name, price, qty))
  }

  total() {
    let sum = 0
    for (const line of this.lines.values()) sum += line.cost()
    return sum
  }
}

// Whole cents, rounded down: 15% off 999 is Math.floor(999 * 85 / 100)
`,
  ),
  'oop-scheduler': snip(
    'Syntax for picking the best object from a list',
    'Syntax for picking the best object from an array',
    `
class Job:
    def __init__(self, name, priority, order):
        self.name = name
        self.priority = priority
        self.order = order                   # 1 for the first job added, then 2...


jobs = [Job("a", 1, 1), Job("b", 5, 2), Job("c", 5, 3)]
# key= says what to compare: highest priority first (so negate it), then oldest
best = min(jobs, key=lambda j: (-j.priority, j.order))
jobs.remove(best)                            # best is b
`,
    `
class Job {
  constructor(name, priority, order) {
    this.name = name
    this.priority = priority
    this.order = order                       // 1 for the first job added, then 2...
  }
}

const jobs = [new Job("a", 1, 1), new Job("b", 5, 2), new Job("c", 5, 3)]
// keep the current best unless the next one has a strictly higher priority (so the oldest wins ties)
const best = jobs.reduce((a, b) => (b.priority > a.priority ? b : a))
jobs.splice(jobs.indexOf(best), 1)           // remove it: best is b
`,
  ),
  'oop-port-1-nouns': snip(
    'Syntax for a class skeleton (empty methods)',
    'Syntax for a class skeleton (empty methods)',
    `
class Kitchen:
    def __init__(self):
        pass                      # pass: an empty body, to fill in later

    def cook(self, order):
        pass


class Waiter:
    def take_order(self, table):
        pass
`,
    `
class Kitchen {
  constructor() {}                // empty braces: a body to fill in later

  cook(order) {}
}

class Waiter {
  takeOrder(table) {}
}
`,
  ),
  'oop-port-2-yard': snip(
    'Syntax for a data class and a class that stores them by key',
    'Syntax for a data class and a class that stores them by key',
    `
class Parcel:
    def __init__(self, label, kg):
        self.label = label
        self.kg = kg


class Shelf:
    def __init__(self):
        self.parcels = {}                  # label -> Parcel

    def put(self, parcel):
        if parcel.label in self.parcels:
            raise ValueError(f"{parcel.label} is already here")
        self.parcels[parcel.label] = parcel

    def labels(self):
        return sorted(self.parcels)        # sorted() on a dict gives its keys, A to Z
`,
    `
class Parcel {
  constructor(label, kg) {
    this.label = label
    this.kg = kg
  }
}

class Shelf {
  constructor() {
    this.parcels = new Map()               // label -> Parcel
  }

  put(parcel) {
    if (this.parcels.has(parcel.label)) throw new Error(\`\${parcel.label} is already here\`)
    this.parcels.set(parcel.label, parcel)
  }

  labels() {
    return [...this.parcels.keys()].sort() // the keys, A to Z
  }
}
`,
  ),
  'oop-port-3-ship': snip(
    'Syntax for copying a list you are given, and optional arguments',
    'Syntax for copying an array you are given, and optional arguments',
    `
class Order:
    def __init__(self, table, kind, dishes, extras=None):
        if kind not in ("eat in", "take away"):
            raise ValueError(f"unknown kind {kind}")
        self.table = table
        self.kind = kind
        self.dishes = list(dishes)          # your own copy: the caller's list can change later
        self.extras = list(extras or [])    # None means "nothing given"

    def waiting(self):
        return [d for d in self.dishes if d not in self.extras]
`,
    `
class Order {
  constructor(table, kind, dishes, extras = []) {   // extras is [] unless given
    if (kind !== "eat in" && kind !== "take away") throw new Error(\`unknown kind \${kind}\`)
    this.table = table
    this.kind = kind
    this.dishes = [...dishes]               // your own copy: the caller's array can change later
    this.extras = [...extras]
  }

  waiting() {
    return this.dishes.filter((d) => !this.extras.includes(d))
  }
}
`,
  ),
  'oop-port-4-crane': snip(
    'Syntax for one object working on two others',
    'Syntax for one object working on two others',
    `
class Mover:
    def __init__(self):
        self.trips = 0

    def move(self, item, source, target):
        if item not in source.items:          # check everything first...
            raise ValueError(f"{item} isn't there")
        if target.full():
            raise ValueError("no room")
        source.items.remove(item)             # ...then change both
        target.items.append(item)
        self.trips += 1
`,
    `
class Mover {
  constructor() {
    this.trips = 0
  }

  move(item, source, target) {
    if (!source.items.includes(item)) throw new Error(\`\${item} isn't there\`)   // check everything first...
    if (target.full()) throw new Error("no room")
    source.items.splice(source.items.indexOf(item), 1)                          // ...then change both
    target.items.push(item)
    this.trips += 1
  }
}
`,
  ),
  'oop-port-5-port': snip(
    'Syntax for a coordinator that owns its parts',
    'Syntax for a coordinator that owns its parts',
    `
class Restaurant:
    def __init__(self):
        self.kitchen = Kitchen()            # it makes and keeps its own parts
        self.tables = {}                    # number -> Table
        self.log = []

    def seat(self, table):
        if table.number in self.tables:
            raise ValueError("table taken")
        self.tables[table.number] = table
        self.log.append(f"seated table {table.number}")

    def serve(self, number):
        table = self.tables[number]         # find it, then let the parts do the work
        for dish in table.waiting():
            self.kitchen.cook(dish)
`,
    `
class Restaurant {
  constructor() {
    this.kitchen = new Kitchen()            // it makes and keeps its own parts
    this.tables = new Map()                 // number -> Table
    this.log = []
  }

  seat(table) {
    if (this.tables.has(table.number)) throw new Error("table taken")
    this.tables.set(table.number, table)
    this.log.push(\`seated table \${table.number}\`)
  }

  serve(number) {
    const table = this.tables.get(number)   // find it, then let the parts do the work
    for (const dish of table.waiting()) this.kitchen.cook(dish)
  }
}
`,
  ),
  'oop-port-full': snip(
    'Syntax recap: a Python class',
    'Syntax recap: a JavaScript class',
    `
class Name(Parent):                 # (Parent) only if it inherits
    shared = 0                      # class data: one for every object

    def __init__(self, a, items=None):
        super().__init__()          # only if it inherits
        self.a = a                  # object data: one per object
        self.items = list(items or [])

    def method(self, x):
        if x is None:
            raise ValueError("why")  # refuse before changing anything
        self.items.append(x)
        return len(self.items)


obj = Name(1)
obj.method("x")
`,
    `
class Name extends Parent {         // extends Parent only if it inherits
  static shared = 0                 // class data: one for every object

  constructor(a, items = []) {
    super()                         // only if it inherits, and before using this
    this.a = a                      // object data: one per object
    this.items = [...items]
  }

  method(x) {
    if (x === null) throw new Error("why")   // refuse before changing anything
    this.items.push(x)
    return this.items.length
  }
}

const obj = new Name(1)
obj.method("x")
`,
  ),
  'oop-army-1-soldier': snip(
    'Syntax for keeping a value between limits',
    'Syntax for keeping a value between limits',
    `
class Battery:
    def __init__(self, capacity):
        self.capacity = capacity
        self.charge = capacity              # starts full

    def use(self, amount):
        if amount < 0:
            raise ValueError("can't use a negative amount")
        self.charge = max(0, self.charge - amount)          # never below 0
        return self.charge

    def recharge(self, amount):
        self.charge = min(self.capacity, self.charge + amount)  # never above capacity
        return self.charge

    def power(self, lamp):
        return lamp.switch_on(self)         # ask the other object to do its part
`,
    `
class Battery {
  constructor(capacity) {
    this.capacity = capacity
    this.charge = capacity                // starts full
  }

  use(amount) {
    if (amount < 0) throw new Error("can't use a negative amount")
    this.charge = Math.max(0, this.charge - amount)              // never below 0
    return this.charge
  }

  recharge(amount) {
    this.charge = Math.min(this.capacity, this.charge + amount)  // never above capacity
    return this.charge
  }

  power(lamp) {
    return lamp.switchOn(this)            // ask the other object to do its part
  }
}
`,
  ),
  'oop-army-2-units': snip(
    "Syntax for overriding a method and calling the parent's version",
    "Syntax for overriding a method and calling the parent's version",
    `
class Employee:
    def __init__(self, name, salary):
        self.name = name
        self.salary = salary

    def pay(self):
        return self.salary


class Manager(Employee):                    # a Manager is an Employee
    def __init__(self, name):
        super().__init__(name, 5000)        # fixed numbers for every manager
        self.reports = []                   # something only managers have

    def pay(self):                          # override...
        return super().pay() + 500          # ...but reuse the parent's answer


print(Manager("Ida").pay())                 # 5500
`,
    `
class Employee {
  constructor(name, salary) {
    this.name = name
    this.salary = salary
  }

  pay() {
    return this.salary
  }
}

class Manager extends Employee {            // a Manager is an Employee
  constructor(name) {
    super(name, 5000)                       // fixed numbers for every manager
    this.reports = []                       // something only managers have
  }

  pay() {                                   // override...
    return super.pay() + 500                // ...but reuse the parent's answer
  }
}

console.log(new Manager("Ida").pay())       // 5500
`,
  ),
  'oop-army-3-barracks': snip(
    'Syntax for class data and choosing a class from a table',
    'Syntax for static data and choosing a class from a table',
    `
class Bread:
    def __init__(self, label):
        self.label = label


class Cake:
    def __init__(self, label):
        self.label = label


class Bakery:
    PRICES = {"bread": 3, "cake": 12}       # on the class: shared by every bakery
    RECIPES = {"bread": Bread, "cake": Cake}  # classes are values: store them

    def __init__(self, cash):
        self.cash = cash                    # on the object: each bakery's own

    def bake(self, kind, label):
        if kind not in Bakery.RECIPES:
            raise ValueError(f"no recipe for {kind}")
        made = Bakery.RECIPES[kind](label)  # look up the class, then call it
        self.cash -= Bakery.PRICES[kind]
        return made
`,
    `
class Bread {
  constructor(label) {
    this.label = label
  }
}

class Cake {
  constructor(label) {
    this.label = label
  }
}

class Bakery {
  static PRICES = { bread: 3, cake: 12 }       // on the class: shared by every bakery
  static RECIPES = { bread: Bread, cake: Cake } // classes are values: store them

  constructor(cash) {
    this.cash = cash                           // on the object: each bakery's own
  }

  bake(kind, label) {
    if (!Object.hasOwn(Bakery.RECIPES, kind)) throw new Error(\`no recipe for \${kind}\`)
    const made = new Bakery.RECIPES[kind](label)   // look up the class, then new it
    this.cash -= Bakery.PRICES[kind]
    return made
  }
}
`,
  ),
  'oop-army-4-counters': snip(
    'Syntax for a method each class answers in its own way',
    'Syntax for a method each class answers in its own way',
    `
class Hand:
    def beats(self, other):                 # the default answer
        return False


class Rock(Hand):
    def beats(self, other):
        return isinstance(other, Scissors)  # written below: looked up only when this runs


class Paper(Hand):
    def beats(self, other):
        return isinstance(other, Rock)


class Scissors(Hand):
    def beats(self, other):
        return isinstance(other, Paper)


print(Rock().beats(Scissors()), Rock().beats(Paper()))   # True False
`,
    `
class Hand {
  beats(other) {                            // the default answer
    return false
  }
}

class Rock extends Hand {
  beats(other) {
    return other instanceof Scissors        // written below: looked up only when this runs
  }
}

class Paper extends Hand {
  beats(other) {
    return other instanceof Rock
  }
}

class Scissors extends Hand {
  beats(other) {
    return other instanceof Paper
  }
}

console.log(new Rock().beats(new Scissors()), new Rock().beats(new Paper()))   // true false
`,
  ),
  'oop-army-5-squad': snip(
    'Syntax for an object that holds a line of other objects',
    'Syntax for an object that holds a line of other objects',
    `
class Ticket:
    def __init__(self, number):
        self.number = number
        self.served = False


class Queue:
    def __init__(self):
        self.tickets = []                   # holds Ticket objects, in order

    def join(self, ticket):
        if ticket in self.tickets:          # in: is this very object already here?
            raise ValueError("already waiting")
        self.tickets.append(ticket)

    def next_up(self):
        for ticket in self.tickets:         # the first one that matches
            if not ticket.served:
                return ticket
        return None                         # nobody left

    def serve_all(self):
        while self.next_up() is not None:   # ask again after every change
            self.next_up().served = True
`,
    `
class Ticket {
  constructor(number) {
    this.number = number
    this.served = false
  }
}

class Queue {
  constructor() {
    this.tickets = []                       // holds Ticket objects, in order
  }

  join(ticket) {
    if (this.tickets.includes(ticket)) throw new Error("already waiting")   // this very object?
    this.tickets.push(ticket)
  }

  nextUp() {
    return this.tickets.find((t) => !t.served) ?? null   // the first one that matches, or null
  }

  serveAll() {
    while (this.nextUp() !== null) this.nextUp().served = true   // ask again after every change
  }
}
`,
  ),
  'oop-army-6-battle': snip(
    'Syntax for a class that runs turns until someone wins',
    'Syntax for a class that runs turns until someone wins',
    `
class Race:
    def __init__(self, a, b, finish):       # a and b are runner objects with .name and .step()
        self.a = a
        self.b = b
        self.finish = finish
        self.turns = 0
        self.log = []
        self.winner = None                  # None until the race is decided

    def run(self, max_turns=10):
        for _ in range(max_turns):          # at most max_turns more turns
            self.turns += 1
            for runner in [self.a, self.b]:
                if runner.step() >= self.finish:
                    self.winner = runner.name
                    break
            self.log.append(f"turn {self.turns}")
            if self.winner is not None:
                return self.winner
        return "no winner yet"
`,
    `
class Race {
  constructor(a, b, finish) {               // a and b are runner objects with .name and .step()
    this.a = a
    this.b = b
    this.finish = finish
    this.turns = 0
    this.log = []
    this.winner = null                      // null until the race is decided
  }

  run(maxTurns = 10) {
    for (let i = 0; i < maxTurns; i++) {    // at most maxTurns more turns
      this.turns += 1
      for (const runner of [this.a, this.b]) {
        if (runner.step() >= this.finish) {
          this.winner = runner.name
          break
        }
      }
      this.log.push(\`turn \${this.turns}\`)
      if (this.winner !== null) return this.winner
    }
    return "no winner yet"
  }
}
`,
  ),
}

// PHP's examples, on the same cats, carts and clinics. Like the glossary cards, they leave out
// the opening <?php tag, which the editor's code already has.
const PHP_SYNTAX: Record<string, [title: string, code: string]> = {
  'oop-first-class': [
    'Syntax for a PHP class',
    `
class Cat {                            // class Name { starts the blueprint
    public string $name;               // declare the data each cat keeps

    public function __construct(string $name) {   // runs on new Cat("Tom"); $this is the new cat
        $this->name = $name;           // save data on this cat
    }

    public function greet(): string {  // a method: a function inside the class
        return "hi, I'm " . $this->name;
    }
}

$tom = new Cat("Tom");                 // make an object with new
echo $tom->name, "\\n";                 // read its data with ->
echo $tom->greet(), "\\n";              // call a method with ->
`,
  ],
  'oop-counter': [
    'Syntax for a method that changes the object',
    `
class Score {
    public int $points = 0;            // every new Score starts at 0

    public function win(int $n): int {
        $this->points += $n;           // change this object's data...
        return $this->points;          // ...and hand back the new value
    }
}

$s = new Score();
$s->win(3);                            // $s->points is now 3, and stays 3
$s->win(2);                            // returns 5
`,
  ],
  'oop-shared-manifest': [
    'Syntax: data on the class vs data on each object',
    `
class Box {
    public static array $shared = [];  // static: ONE array, on the class (Box::$shared)
    public array $own = [];            // a property: a new array for each Box
}

$a = new Box();
$b = new Box();
$a->own[] = "x";                       // only $a's array changes
Box::$shared[] = "y";                  // every Box sees this one
`,
  ],
  'oop-fix-manifest': [
    'Syntax for giving each object its own array',
    `
class Bag {
    public array $items = [];          // made fresh every time a Bag is made

    public function __construct(public string $owner) {}   // a promoted property: declared and saved in one go

    public function put(string $item): void {
        $this->items[] = $item;        // $this->items: this bag's own array
    }
}
`,
  ],
  'oop-class-data': [
    'Syntax for static (class-wide) data',
    `
class Player {
    public static int $joined = 0;     // static: lives on the class, as Player::$joined
    public int $id;

    public function __construct(public string $name) {
        self::$joined += 1;            // reach it through the class: self:: inside, Player:: outside
        $this->id = self::$joined;     // copy the current value onto this player
    }
}

new Player("Ada");
echo Player::$joined, "\\n";            // 1
`,
  ],
  'oop-composition': [
    'Syntax for an object that holds other objects',
    `
class Egg {
    public function __construct(public string $size) {}
}

class Carton {
    public array $eggs = [];                       // will hold Egg objects

    public function __construct(public int $room) {}

    public function add(Egg $egg): void {
        $this->eggs[] = $egg;                      // store the object itself
    }

    public function sizes(): array {
        return array_map(fn($e) => $e->size, $this->eggs);   // ask each egg for its data
    }
}

$box = new Carton(6);
$box->add(new Egg("L"));
print_r($box->sizes());                            // ["L"]
`,
  ],
  'oop-printing': [
    'Syntax for __toString() and an equals method',
    `
class Point {
    public function __construct(public int $x, public int $y) {}

    public function __toString(): string {         // used by echo, "$p" and (string) $p
        return "Point({$this->x}, {$this->y})";
    }

    public function equals($other): bool {         // === is always "the same object?", so write a method
        return $other instanceof Point && $this->x === $other->x && $this->y === $other->y;
    }
}

echo new Point(1, 2), "\\n";                        // Point(1, 2)
var_dump((new Point(1, 2))->equals(new Point(1, 2)));   // bool(true)
`,
  ],
  'oop-bank-account': [
    'Syntax for refusing bad input with throw',
    `
class Thermostat {
    public function __construct(public int $temp = 20) {}   // 20 unless you pass one

    public function set(int $degrees): int {
        if ($degrees < 5 || $degrees > 30) {                  // check first...
            throw new InvalidArgumentException("out of range");   // ...stop here: nothing has changed
        }
        $this->temp = $degrees;                               // ...then change
        return $this->temp;
    }
}
`,
  ],
  'oop-library': [
    'Syntax for one class looking after objects of another',
    `
class Song {
    public bool $playing = false;

    public function __construct(public string $title) {}
}

class Playlist {
    private array $songs = [];                 // title => Song

    public function add(Song $song): void {
        $this->songs[$song->title] = $song;
    }

    public function play(string $title): void {
        if (!isset($this->songs[$title])) throw new RuntimeException("no song $title");
        $this->songs[$title]->playing = true;  // change the Song object it holds
    }
}
`,
  ],
  'oop-parking-lot': [
    'Syntax for a keyed array inside an object',
    `
class Cloakroom {
    private array $coats = [];                 // owner => hook number

    public function __construct(public int $hooks) {}

    public function hang(string $owner, int $hook): void {
        $this->coats[$owner] = $hook;          // add (or replace)
    }

    public function find(string $owner): ?int {
        return $this->coats[$owner] ?? null;   // null when it isn't there
    }

    public function take(string $owner): int {
        $hook = $this->coats[$owner];
        unset($this->coats[$owner]);           // remove it
        return $hook;
    }

    public function free(): int {
        return $this->hooks - count($this->coats);
    }
}
`,
  ],
  'oop-warehouse': [
    'Syntax for methods that use each other',
    `
class Pantry {
    private array $jars = [];                         // name => how many

    public function count(string $name): int {
        return $this->jars[$name] ?? 0;               // 0 if it was never added
    }

    public function use(string $name): void {
        if ($this->count($name) === 0) {              // one method calling another: $this->count(...)
            throw new RuntimeException("no $name left");
        }
        $this->jars[$name] -= 1;
        if ($this->jars[$name] === 0) unset($this->jars[$name]);   // remove the key entirely
    }

    public function names(): array {
        $names = array_keys($this->jars);
        sort($names);                                 // the keys, A to Z (sort changes the array)
        return $names;
    }
}
`,
  ],
  'oop-shapes': [
    'Syntax for inheritance: extends and parent::',
    `
class Animal {
    public function __construct(public string $name) {}

    public function sound(): string {
        throw new LogicException("each animal has its own");
    }

    public function speak(): string {
        return "{$this->name}: " . $this->sound();   // calls the child's sound()
    }
}

class Duck extends Animal {                // a Duck is a kind of Animal
    public function __construct() {
        parent::__construct("duck");       // let Animal set things up
    }

    public function sound(): string {      // override: Duck's own version
        return "quack";
    }
}

echo (new Duck())->speak(), "\\n";          // duck: quack
`,
  ],
  'oop-hotel': [
    'Syntax for a manager class that hands out ids',
    `
class Clinic {
    private int $nextId = 1;                  // ids 1, 2, 3...
    private array $visits = [];               // id => ["patient" => ..., "doctor" => ..., "day" => ...]

    public function __construct(private array $doctors) {}

    public function book(string $patient, string $doctor, int $day): int {
        if (!in_array($doctor, $this->doctors, true)) throw new InvalidArgumentException("no such doctor");
        $id = $this->nextId++;
        $this->visits[$id] = ["patient" => $patient, "doctor" => $doctor, "day" => $day];
        return $id;
    }

    public function cancel(int $id): void {
        if (!isset($this->visits[$id])) throw new RuntimeException("no visit $id");
        unset($this->visits[$id]);
    }
}
`,
  ],
  'oop-vending': [
    'Syntax for state that changes only after every check passes',
    `
class Arcade {
    public int $credits = 0;
    public array $games = [];                     // name => cost

    public function insert(int $coins): void {
        if ($coins <= 0) throw new InvalidArgumentException("insert a positive amount");
        $this->credits += $coins;
    }

    public function play(string $game): void {
        if (!isset($this->games[$game])) throw new RuntimeException("no game $game");
        $cost = $this->games[$game];
        if ($this->credits < $cost) throw new RuntimeException("not enough credits");   // nothing has changed yet
        $this->credits -= $cost;                                                       // every check passed: now change
    }
}
`,
  ],
  'oop-cart': [
    'Syntax for a small helper class and default arguments',
    `
class Line {
    public function __construct(public string $name, public int $price, public int $qty) {}

    public function cost(): int {
        return $this->price * $this->qty;
    }
}

class Order {
    private array $lines = [];                       // name => Line; an array keeps the order you added

    public function add(string $name, int $price, int $qty = 1): void {   // $qty is 1 unless the caller gives one
        if (isset($this->lines[$name])) $this->lines[$name]->qty += $qty;
        else $this->lines[$name] = new Line($name, $price, $qty);
    }

    public function total(): int {
        $sum = 0;
        foreach ($this->lines as $line) $sum += $line->cost();
        return $sum;
    }
}
// Whole cents, rounded down: 15% off 999 is intdiv(999 * 85, 100)
`,
  ],
  'oop-scheduler': [
    'Syntax for picking the best object from an array',
    `
class Job {
    // $order is 1 for the first job added, then 2...
    public function __construct(public string $name, public int $priority, public int $order) {}
}

$jobs = [new Job("a", 1, 1), new Job("b", 5, 2), new Job("c", 5, 3)];
// keep the current best unless the next one has a strictly higher priority (so the oldest wins ties)
$best = $jobs[0];
foreach ($jobs as $job) {
    if ($job->priority > $best->priority) $best = $job;
}
array_splice($jobs, array_search($best, $jobs, true), 1);   // remove it: $best is b
`,
  ],
  'oop-port-1-nouns': [
    'Syntax for a class skeleton (empty methods)',
    `
class Kitchen {
    public function __construct() {}     // empty braces: a body to fill in later
    public function cook($order) {}
}

class Waiter {
    public function takeOrder($table) {}
}
`,
  ],
  'oop-port-2-yard': [
    'Syntax for a data class and a class that stores them by key',
    `
class Parcel {
    public function __construct(public string $label, public int $kg) {}
}

class Shelf {
    private array $parcels = [];               // label => Parcel

    public function put(Parcel $parcel): void {
        if (isset($this->parcels[$parcel->label])) throw new RuntimeException("{$parcel->label} is already here");
        $this->parcels[$parcel->label] = $parcel;
    }

    public function labels(): array {
        $labels = array_keys($this->parcels);
        sort($labels);                         // the keys, A to Z
        return $labels;
    }
}
`,
  ],
  'oop-port-3-ship': [
    'Syntax for keeping an array you are given, and optional arguments',
    `
class Order {
    // $extras is [] unless given. PHP copies an array when you assign it,
    // so $this->dishes is your own copy: the caller's array can change later.
    public function __construct(public int $table, public string $kind, public array $dishes, public array $extras = []) {
        if ($kind !== "eat in" && $kind !== "take away") throw new InvalidArgumentException("unknown kind $kind");
    }

    public function waiting(): array {
        return array_values(array_filter($this->dishes, fn($d) => !in_array($d, $this->extras, true)));
    }
}
`,
  ],
  'oop-port-4-crane': [
    'Syntax for one object working on two others',
    `
class Mover {
    public int $trips = 0;

    public function move(string $item, Room $source, Room $target): void {
        if (!in_array($item, $source->items, true)) throw new RuntimeException("$item isn't there");   // check everything first...
        if ($target->full()) throw new RuntimeException("no room");
        $source->remove($item);                                                                     // ...then change both
        $target->add($item);
        $this->trips += 1;
    }
}
`,
  ],
  'oop-port-5-port': [
    'Syntax for a coordinator that owns its parts',
    `
class Restaurant {
    public Kitchen $kitchen;
    private array $tables = [];                 // number => Table
    public array $log = [];

    public function __construct() {
        $this->kitchen = new Kitchen();         // it makes and keeps its own parts
    }

    public function seat(Table $table): void {
        if (isset($this->tables[$table->number])) throw new RuntimeException("table taken");
        $this->tables[$table->number] = $table;
        $this->log[] = "seated table {$table->number}";
    }

    public function serve(int $number): void {
        $table = $this->tables[$number];        // find it, then let the parts do the work
        foreach ($table->waiting() as $dish) $this->kitchen->cook($dish);
    }
}
`,
  ],
  'oop-port-full': [
    'Syntax recap: a PHP class',
    `
class Name extends ParentClass {          // extends ParentClass only if it inherits
    public static int $shared = 0;        // class data: one for every object
    public array $items;                  // object data: one per object

    public function __construct(public int $a, array $items = []) {
        parent::__construct();            // only if it inherits
        $this->items = $items;            // an array is copied when assigned
    }

    public function method($x): int {
        if ($x === null) throw new InvalidArgumentException("why");   // refuse before changing anything
        $this->items[] = $x;
        return count($this->items);
    }
}

$obj = new Name(1);
$obj->method("x");
`,
  ],
  'oop-army-1-soldier': [
    'Syntax for keeping a value between limits',
    `
class Battery {
    public int $charge;

    public function __construct(public int $capacity) {
        $this->charge = $capacity;                // starts full
    }

    public function use(int $amount): int {
        if ($amount < 0) throw new InvalidArgumentException("can't use a negative amount");
        $this->charge = max(0, $this->charge - $amount);                 // never below 0
        return $this->charge;
    }

    public function recharge(int $amount): int {
        $this->charge = min($this->capacity, $this->charge + $amount);   // never above capacity
        return $this->charge;
    }

    public function power(Lamp $lamp): bool {
        return $lamp->switchOn($this);            // ask the other object to do its part
    }
}
`,
  ],
  'oop-army-2-units': [
    "Syntax for overriding a method and calling the parent's version",
    `
class Employee {
    public function __construct(public string $name, public int $salary) {}

    public function pay(): int {
        return $this->salary;
    }
}

class Manager extends Employee {                // a Manager is an Employee
    public array $reports = [];                 // something only managers have

    public function __construct(string $name) {
        parent::__construct($name, 5000);       // fixed numbers for every manager
    }

    public function pay(): int {                // override...
        return parent::pay() + 500;             // ...but reuse the parent's answer
    }
}

echo (new Manager("Ida"))->pay(), "\\n";         // 5500
`,
  ],
  'oop-army-3-barracks': [
    'Syntax for class constants and choosing a class from a table',
    `
class Bread {
    public function __construct(public string $label) {}
}

class Cake {
    public function __construct(public string $label) {}
}

class Bakery {
    public const PRICES = ["bread" => 3, "cake" => 12];                    // on the class: shared
    public const RECIPES = ["bread" => Bread::class, "cake" => Cake::class]; // class names

    public function __construct(public int $cash) {}    // on the object: each bakery's own

    public function bake(string $kind, string $label): object {
        if (!isset(self::RECIPES[$kind])) throw new InvalidArgumentException("no recipe for $kind");
        $class = self::RECIPES[$kind];
        $made = new $class($label);                     // new with a class name in a variable
        $this->cash -= self::PRICES[$kind];
        return $made;
    }
}
`,
  ],
  'oop-army-4-counters': [
    'Syntax for a method each class answers in its own way',
    `
class Hand {
    public function beats(Hand $other): bool {   // the default answer
        return false;
    }
}

class Rock extends Hand {
    public function beats(Hand $other): bool {
        return $other instanceof Scissors;       // written below: looked up only when this runs
    }
}

class Paper extends Hand {
    public function beats(Hand $other): bool {
        return $other instanceof Rock;
    }
}

class Scissors extends Hand {
    public function beats(Hand $other): bool {
        return $other instanceof Paper;
    }
}

var_dump((new Rock())->beats(new Scissors()));   // bool(true)
`,
  ],
  'oop-army-5-squad': [
    'Syntax for an object that holds a line of other objects',
    `
class Ticket {
    public bool $served = false;

    public function __construct(public int $number) {}
}

class Queue {
    public array $tickets = [];                  // holds Ticket objects, in order

    public function join(Ticket $ticket): void {
        if (in_array($ticket, $this->tickets, true)) {   // true: this very object?
            throw new RuntimeException("already waiting");
        }
        $this->tickets[] = $ticket;
    }

    public function nextUp(): ?Ticket {
        foreach ($this->tickets as $ticket) {    // the first one that matches
            if (!$ticket->served) return $ticket;
        }
        return null;                             // nobody left
    }

    public function serveAll(): void {
        while ($this->nextUp() !== null) $this->nextUp()->served = true;   // ask again after every change
    }
}
`,
  ],
  'oop-army-6-battle': [
    'Syntax for a class that runs turns until someone wins',
    `
class Race {
    public int $turns = 0;
    public array $log = [];
    public ?string $winner = null;               // null until the race is decided

    // $a and $b are runner objects with ->name and ->step()
    public function __construct(public object $a, public object $b, public int $finish) {}

    public function run(int $maxTurns = 10): string {
        for ($i = 0; $i < $maxTurns; $i++) {     // at most $maxTurns more turns
            $this->turns += 1;
            foreach ([$this->a, $this->b] as $runner) {
                if ($runner->step() >= $this->finish) {
                    $this->winner = $runner->name;
                    break;
                }
            }
            $this->log[] = "turn {$this->turns}";
            if ($this->winner !== null) return $this->winner;
        }
        return "no winner yet";
    }
}
`,
  ],
}

export const OOP_SYNTAX: Record<string, SyntaxSnippet> = Object.fromEntries(
  Object.entries(BASE).map(([id, s]) => {
    const [title, code] = PHP_SYNTAX[id]
    return [id, { title: { ...(s.title as object), php: title }, code: { ...s.code, php: code.trim() } } as SyntaxSnippet]
  }),
)

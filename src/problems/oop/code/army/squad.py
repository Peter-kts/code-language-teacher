class Squad:
    def __init__(self, name):
        self.name = name
        self.units = []  # composition: a squad has units, it isn't one

    def add(self, unit):
        if unit in self.units:
            raise ValueError(f"{unit.name} is already in {self.name}")
        if not unit.is_alive():
            raise ValueError(f"{unit.name} has fallen and can't join")
        self.units.append(unit)
        return len(self.units)

    def alive(self):
        return [unit.name for unit in self.units if unit.is_alive()]

    def front(self):
        for unit in self.units:
            if unit.is_alive():
                return unit
        return None

    def strength(self):
        return sum(unit.attack for unit in self.units if unit.is_alive())

    def defeated(self):
        return self.front() is None

    def attack(self, enemy):
        fallen = 0
        for unit in self.units:
            target = enemy.front()  # ask again each time: the last strike may have felled the front
            if target is None:
                break
            if not unit.is_alive():
                continue
            unit.strike(target)  # the unit knows its own bonuses and charge
            if not target.is_alive():
                fallen += 1
        return fallen

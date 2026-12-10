class Barracks:
    # Class data: the same price list for every barracks, so it lives on the class.
    COSTS = {"archer": 50, "footman": 60, "cavalry": 100}
    KINDS = {"archer": Archer, "footman": Footman, "cavalry": Cavalry}  # a class is a value too

    def __init__(self, gold):
        self.gold = gold  # object data: each barracks has its own purse
        self.units = []

    def train(self, kind, name):
        if kind not in Barracks.KINDS:
            raise ValueError(f"no unit called {kind}")
        cost = Barracks.COSTS[kind]
        if cost > self.gold:
            raise ValueError(f"a {kind} costs {cost}, and there is only {self.gold} gold")
        unit = Barracks.KINDS[kind](name)  # look the class up, then call it to make the unit
        self.gold -= cost
        self.units.append(unit)
        return unit

    def roster(self):
        return [unit.name for unit in self.units]

    def count(self, kind):
        return len([unit for unit in self.units if unit.kind == kind])

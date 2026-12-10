class Unit:
    def __init__(self, name, kind, hp, attack):
        self.name = name
        self.kind = kind
        self.hp = hp
        self.max_hp = hp
        self.attack = attack

    def is_alive(self):
        return self.hp > 0

    def describe(self):
        return f"{self.name} the {self.kind}, {self.hp}/{self.max_hp} hp"

    def take_damage(self, amount):
        if amount < 0:
            raise ValueError("damage can't be negative")
        self.hp = max(0, self.hp - amount)
        return self.hp

    def strike_power(self):
        # How hard this strike hits. strike calls it once per strike; Cavalry changes it.
        return self.attack

    def strike(self, target):
        if not self.is_alive():
            raise ValueError(f"{self.name} has fallen and can't strike")
        if not target.is_alive():
            raise ValueError(f"{target.name} has already fallen")
        return target.take_damage(self.strike_power())


class Archer(Unit):
    def __init__(self, name):
        super().__init__(name, "archer", 30, 8)
        self.range = 3  # only archers have a range


class Footman(Unit):
    def __init__(self, name):
        super().__init__(name, "footman", 50, 6)

    def take_damage(self, amount):
        # The shield takes half of every hit (rounded down), then Unit does the rest.
        return super().take_damage(amount // 2)


class Cavalry(Unit):
    def __init__(self, name):
        super().__init__(name, "cavalry", 40, 7)
        self.charged = False  # the first strike is a charge

    def strike_power(self):
        if self.charged:
            return self.attack
        self.charged = True
        return self.attack * 2

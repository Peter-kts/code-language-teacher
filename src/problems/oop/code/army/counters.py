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
        return self.attack

    def bonus_against(self, target):
        # No bonus unless a kind of unit says otherwise.
        return 1

    def strike(self, target):
        if not self.is_alive():
            raise ValueError(f"{self.name} has fallen and can't strike")
        if not target.is_alive():
            raise ValueError(f"{target.name} has already fallen")
        return target.take_damage(self.strike_power() * self.bonus_against(target))


class Archer(Unit):
    def __init__(self, name):
        super().__init__(name, "archer", 30, 8)
        self.range = 3

    def bonus_against(self, target):
        return 2 if isinstance(target, Spearman) else 1  # spearmen wear no armor


class Footman(Unit):
    def __init__(self, name):
        super().__init__(name, "footman", 50, 6)

    def take_damage(self, amount):
        return super().take_damage(amount // 2)


class Cavalry(Unit):
    def __init__(self, name):
        super().__init__(name, "cavalry", 40, 7)
        self.charged = False

    def strike_power(self):
        if self.charged:
            return self.attack
        self.charged = True
        return self.attack * 2

    def bonus_against(self, target):
        return 2 if isinstance(target, Archer) else 1  # riders run archers down


class Spearman(Unit):
    def __init__(self, name):
        super().__init__(name, "spearman", 45, 5)

    def bonus_against(self, target):
        return 3 if isinstance(target, Cavalry) else 1  # long spears stop a horse

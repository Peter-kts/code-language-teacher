class Soldier:
    def __init__(self, name, hp, attack):
        self.name = name
        self.hp = hp
        self.max_hp = hp  # remember full health, so heal knows where to stop
        self.attack = attack

    def is_alive(self):
        return self.hp > 0

    def take_damage(self, amount):
        if amount < 0:
            raise ValueError("damage can't be negative")
        self.hp = max(0, self.hp - amount)  # never below 0
        return self.hp

    def heal(self, amount):
        if not self.is_alive():
            raise ValueError(f"{self.name} has fallen and can't be healed")
        self.hp = min(self.max_hp, self.hp + amount)  # never above full health
        return self.hp

    def strike(self, other):
        if not self.is_alive():
            raise ValueError(f"{self.name} has fallen and can't strike")
        if not other.is_alive():
            raise ValueError(f"{other.name} has already fallen")
        return other.take_damage(self.attack)  # ask the other soldier to take the hit

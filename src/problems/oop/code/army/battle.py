class Battle:
    def __init__(self, attacker, defender):
        if attacker is defender:
            raise ValueError("a squad can't fight itself")
        if attacker.defeated() or defender.defeated():
            raise ValueError("both squads need someone standing")
        self.attacker = attacker
        self.defender = defender
        self.rounds = 0
        self.log = []
        self.winner = None

    def note(self):
        a, d = self.attacker, self.defender
        self.log.append(f"round {self.rounds}: {a.name} {len(a.alive())}, {d.name} {len(d.alive())}")

    def fight(self, max_rounds=20):
        if self.winner is not None:
            raise ValueError(f"this battle is over: {self.winner} won")
        for _ in range(max_rounds):  # max_rounds more rounds, at most
            self.rounds += 1
            self.attacker.attack(self.defender)
            if self.defender.defeated():
                self.winner = self.attacker.name
            else:
                self.defender.attack(self.attacker)
                if self.attacker.defeated():
                    self.winner = self.defender.name
            self.note()
            if self.winner is not None:
                return self.winner
        return "draw"

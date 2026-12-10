class Battle {
  constructor(attacker, defender) {
    if (attacker === defender) throw new Error("a squad can't fight itself")
    if (attacker.defeated() || defender.defeated()) throw new Error("both squads need someone standing")
    this.attacker = attacker
    this.defender = defender
    this.rounds = 0
    this.log = []
    this.winner = null
  }

  note() {
    const a = this.attacker
    const d = this.defender
    this.log.push(`round ${this.rounds}: ${a.name} ${a.alive().length}, ${d.name} ${d.alive().length}`)
  }

  fight(maxRounds = 20) {
    if (this.winner !== null) throw new Error(`this battle is over: ${this.winner} won`)
    for (let i = 0; i < maxRounds; i++) {
      // maxRounds more rounds, at most
      this.rounds += 1
      this.attacker.attack(this.defender)
      if (this.defender.defeated()) {
        this.winner = this.attacker.name
      } else {
        this.defender.attack(this.attacker)
        if (this.attacker.defeated()) this.winner = this.defender.name
      }
      this.note()
      if (this.winner !== null) return this.winner
    }
    return "draw"
  }
}

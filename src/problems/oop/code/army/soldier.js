class Soldier {
  constructor(name, hp, attack) {
    this.name = name
    this.hp = hp
    this.maxHp = hp // remember full health, so heal knows where to stop
    this.attack = attack
  }

  isAlive() {
    return this.hp > 0
  }

  takeDamage(amount) {
    if (amount < 0) throw new Error("damage can't be negative")
    this.hp = Math.max(0, this.hp - amount) // never below 0
    return this.hp
  }

  heal(amount) {
    if (!this.isAlive()) throw new Error(`${this.name} has fallen and can't be healed`)
    this.hp = Math.min(this.maxHp, this.hp + amount) // never above full health
    return this.hp
  }

  strike(other) {
    if (!this.isAlive()) throw new Error(`${this.name} has fallen and can't strike`)
    if (!other.isAlive()) throw new Error(`${other.name} has already fallen`)
    return other.takeDamage(this.attack) // ask the other soldier to take the hit
  }
}

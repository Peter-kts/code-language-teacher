class Unit {
  constructor(name, kind, hp, attack) {
    this.name = name
    this.kind = kind
    this.hp = hp
    this.maxHp = hp
    this.attack = attack
  }

  isAlive() {
    return this.hp > 0
  }

  describe() {
    return `${this.name} the ${this.kind}, ${this.hp}/${this.maxHp} hp`
  }

  takeDamage(amount) {
    if (amount < 0) throw new Error("damage can't be negative")
    this.hp = Math.max(0, this.hp - amount)
    return this.hp
  }

  strikePower() {
    // How hard this strike hits. strike calls it once per strike; Cavalry changes it.
    return this.attack
  }

  strike(target) {
    if (!this.isAlive()) throw new Error(`${this.name} has fallen and can't strike`)
    if (!target.isAlive()) throw new Error(`${target.name} has already fallen`)
    return target.takeDamage(this.strikePower())
  }
}

class Archer extends Unit {
  constructor(name) {
    super(name, "archer", 30, 8)
    this.range = 3 // only archers have a range
  }
}

class Footman extends Unit {
  constructor(name) {
    super(name, "footman", 50, 6)
  }

  takeDamage(amount) {
    // The shield takes half of every hit (rounded down), then Unit does the rest.
    return super.takeDamage(Math.floor(amount / 2))
  }
}

class Cavalry extends Unit {
  constructor(name) {
    super(name, "cavalry", 40, 7)
    this.charged = false // the first strike is a charge
  }

  strikePower() {
    if (this.charged) return this.attack
    this.charged = true
    return this.attack * 2
  }
}

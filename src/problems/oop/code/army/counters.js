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
    return this.attack
  }

  bonusAgainst(target) {
    // No bonus unless a kind of unit says otherwise.
    return 1
  }

  strike(target) {
    if (!this.isAlive()) throw new Error(`${this.name} has fallen and can't strike`)
    if (!target.isAlive()) throw new Error(`${target.name} has already fallen`)
    return target.takeDamage(this.strikePower() * this.bonusAgainst(target))
  }
}

class Archer extends Unit {
  constructor(name) {
    super(name, "archer", 30, 8)
    this.range = 3
  }

  bonusAgainst(target) {
    return target instanceof Spearman ? 2 : 1 // spearmen wear no armor
  }
}

class Footman extends Unit {
  constructor(name) {
    super(name, "footman", 50, 6)
  }

  takeDamage(amount) {
    return super.takeDamage(Math.floor(amount / 2))
  }
}

class Cavalry extends Unit {
  constructor(name) {
    super(name, "cavalry", 40, 7)
    this.charged = false
  }

  strikePower() {
    if (this.charged) return this.attack
    this.charged = true
    return this.attack * 2
  }

  bonusAgainst(target) {
    return target instanceof Archer ? 2 : 1 // riders run archers down
  }
}

class Spearman extends Unit {
  constructor(name) {
    super(name, "spearman", 45, 5)
  }

  bonusAgainst(target) {
    return target instanceof Cavalry ? 3 : 1 // long spears stop a horse
  }
}

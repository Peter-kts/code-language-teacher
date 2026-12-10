class Squad {
  constructor(name) {
    this.name = name
    this.units = [] // composition: a squad has units, it isn't one
  }

  add(unit) {
    if (this.units.includes(unit)) throw new Error(`${unit.name} is already in ${this.name}`)
    if (!unit.isAlive()) throw new Error(`${unit.name} has fallen and can't join`)
    this.units.push(unit)
    return this.units.length
  }

  alive() {
    return this.units.filter((unit) => unit.isAlive()).map((unit) => unit.name)
  }

  front() {
    return this.units.find((unit) => unit.isAlive()) ?? null
  }

  strength() {
    return this.units.filter((unit) => unit.isAlive()).reduce((sum, unit) => sum + unit.attack, 0)
  }

  defeated() {
    return this.front() === null
  }

  attack(enemy) {
    let fallen = 0
    for (const unit of this.units) {
      const target = enemy.front() // ask again each time: the last strike may have felled the front
      if (target === null) break
      if (!unit.isAlive()) continue
      unit.strike(target) // the unit knows its own bonuses and charge
      if (!target.isAlive()) fallen += 1
    }
    return fallen
  }
}

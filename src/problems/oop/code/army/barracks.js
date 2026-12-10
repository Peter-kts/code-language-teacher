class Barracks {
  // Class data: the same price list for every barracks, so it lives on the class.
  static COSTS = { archer: 50, footman: 60, cavalry: 100 }
  static KINDS = { archer: Archer, footman: Footman, cavalry: Cavalry } // a class is a value too

  constructor(gold) {
    this.gold = gold // object data: each barracks has its own purse
    this.units = []
  }

  train(kind, name) {
    if (!Object.hasOwn(Barracks.KINDS, kind)) throw new Error(`no unit called ${kind}`)
    const cost = Barracks.COSTS[kind]
    if (cost > this.gold) throw new Error(`a ${kind} costs ${cost}, and there is only ${this.gold} gold`)
    const unit = new Barracks.KINDS[kind](name) // look the class up, then new it to make the unit
    this.gold -= cost
    this.units.push(unit)
    return unit
  }

  roster() {
    return this.units.map((unit) => unit.name)
  }

  count(kind) {
    return this.units.filter((unit) => unit.kind === kind).length
  }
}

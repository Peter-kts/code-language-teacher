import { describe, expect, it } from 'vitest'
import { phpRun } from './phpRun'

describe('phpRun', () => {
  it('turns variables, method calls and properties into PHP', () => {
    expect(phpRun('const a = new Ship("A"); a.add("C1")\nreturn [a.manifest, a.count()]')).toBe(
      '$a = new Ship("A"); $a->add("C1");\nreturn [$a->manifest, $a->count()];',
    )
  })

  it("reaches a class's own data with ::", () => {
    expect(phpRun('const start = Ship.built\nreturn Ship.built - start')).toBe('$start = Ship::$built;\nreturn Ship::$built - $start;')
  })

  it('brackets a new object that is used straight away', () => {
    expect(phpRun('return new Truck(10).totalWeight()')).toBe('return (new Truck(10))->totalWeight();')
    expect(phpRun('return [new BankAccount("Ada", 100).balance]')).toBe('return [(new BankAccount("Ada", 100))->balance];')
  })

  it('turns for...of into foreach', () => {
    expect(phpRun('for (const code of ["C3", "C4"]) port.yard.add(new Container(code, 5))')).toBe(
      'foreach (["C3", "C4"] as $code) $port->yard->add(new Container($code, 5));',
    )
  })

  it('leaves strings alone', () => {
    expect(phpRun('return ["a.b", "const x", \'it\\\'s\']')).toBe('return ["a.b", "const x", \'it\\\'s\'];')
  })
})

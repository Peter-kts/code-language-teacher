import type { Problem } from '../problems'
import { check, make, refused, stepAnswer, stepStarter, t } from './build'

// The army: interview-style word problems about commanding units in battle (da asked for these,
// 2026-12-09). Six steps, easy to medium, each building on the one before, like the port:
// a soldier, then kinds of unit (inheritance), a barracks that trains them (class data and a
// factory), counters (overriding a method per class), squads (composition), and a battle
// (a coordinator class). Code pieces live in ./code/army; later steps are given the earlier ones.

const easy = make('oop-army', 'Easy')
const medium = make('oop-army', 'Medium')
const starter = (given: string[], stub: string) => stepStarter('army', given, stub)
const answer = (upTo: string[]) => stepAnswer('army', upTo, upTo[upTo.length - 1])

/** Red: a cavalry rider and an archer. Blue: an archer and a spearman. */
const PY_SQUADS =
  'red = Squad("Red"); cy = Cavalry("Cy"); ada = Archer("Ada"); red.add(cy); red.add(ada)\nblue = Squad("Blue"); bo = Archer("Bo"); sam = Spearman("Sam"); blue.add(bo); blue.add(sam)'
const JS_SQUADS =
  'const red = new Squad("Red"); const cy = new Cavalry("Cy"); const ada = new Archer("Ada"); red.add(cy); red.add(ada)\nconst blue = new Squad("Blue"); const bo = new Archer("Bo"); const sam = new Spearman("Sam"); blue.add(bo); blue.add(sam)'

/** A squad named `name` made of the units listed, as Python and as JavaScript. */
const squadOf = (name: string, units: string[]) => ({
  python: `${name.toLowerCase()} = Squad("${name}")\nfor u in [${units.map((u) => `${u.split(':')[0]}("${u.split(':')[1]}")`).join(', ')}]: ${name.toLowerCase()}.add(u)`,
  javascript: `const ${name.toLowerCase()} = new Squad("${name}")\nfor (const u of [${units.map((u) => `new ${u.split(':')[0]}("${u.split(':')[1]}")`).join(', ')}]) ${name.toLowerCase()}.add(u)`,
})

export const ARMY_PROBLEMS: Problem[] = [
  easy({
    id: 'oop-army-1-soldier',
    title: 'Army 1: A Soldier',
    classes: 'Soldier',
    concepts: { python: ['class-syntax', 'constructor', 'raise-errors'], javascript: ['class-syntax', 'constructor', 'raise-errors'], php: ['class-syntax', 'constructor', 'raise-errors'] },
    statement: [
      'You are a general, and every army starts with one soldier. Model a soldier who has a name, health points (hp) and an attack, can take damage, can be healed, and can strike another soldier.',
      'The rules are the kind interviewers like to hide in the story: hp never drops below 0, healing never goes above the hp the soldier started with, and a soldier who has fallen (hp 0) can\'t strike, be struck or be healed.',
    ],
    hints: [
      t('Save the starting hp twice in __init__: self.hp changes in battle, self.max_hp stays as the cap for heal.', 'Save the starting hp twice in the constructor: this.hp changes in battle, this.maxHp stays as the cap for heal.', 'Save the starting hp twice in the constructor: $this->hp changes in battle, $this->maxHp stays as the cap for heal.'),
      t('max(0, self.hp - amount) keeps hp from going below 0, and min(self.max_hp, ...) keeps heal under the cap.', 'Math.max(0, this.hp - amount) keeps hp from going below 0, and Math.min(this.maxHp, ...) keeps heal under the cap.', 'max(0, $this->hp - $amount) keeps hp from going below 0, and min($this->maxHp, ...) keeps heal under the cap.'),
      t('strike doesn\'t change the other soldier\'s hp itself: it calls other.take_damage(self.attack), and lets that soldier apply its own rules.', 'strike doesn\'t change the other soldier\'s hp itself: it calls other.takeDamage(this.attack), and lets that soldier apply its own rules.', 'strike doesn\'t change the other soldier\'s hp itself: it calls $other->takeDamage($this->attack), and lets that soldier apply its own rules.'),
    ],
    starters: starter([], 'soldier'),
    answer: answer(['soldier']),
    design: [
      'Each soldier guards its own hp. Other code asks it to take damage instead of setting hp directly, so the "never below 0" rule lives in one place. That is encapsulation: the object owns its data and the rules about it.',
      'Two soldiers are two objects from one class: hitting Bo changes Bo\'s hp and nobody else\'s.',
    ],
    tests: [
      check(
        'a soldier starts at full health',
        's = Soldier("Ada", 30, 5)\nreturn [s.name, s.hp, s.max_hp, s.attack, s.is_alive()]',
        'const s = new Soldier("Ada", 30, 5)\nreturn [s.name, s.hp, s.maxHp, s.attack, s.isAlive()]',
        ['Ada', 30, 30, 5, true],
      ),
      check(
        'damage lowers hp, but never below 0',
        's = Soldier("Ada", 30, 5)\nfirst = s.take_damage(12)\nreturn [first, s.take_damage(50), s.is_alive()]',
        'const s = new Soldier("Ada", 30, 5)\nconst first = s.takeDamage(12)\nreturn [first, s.takeDamage(50), s.isAlive()]',
        [18, 0, false],
      ),
      check(
        "a strike deals the striker's attack",
        'a = Soldier("Ada", 30, 5); b = Soldier("Bo", 20, 4)\nleft = a.strike(b)\nreturn [left, b.hp, a.hp]',
        'const a = new Soldier("Ada", 30, 5); const b = new Soldier("Bo", 20, 4)\nconst left = a.strike(b)\nreturn [left, b.hp, a.hp]',
        [15, 15, 30],
      ),
      check(
        'healing stops at full health',
        's = Soldier("Ada", 30, 5); s.take_damage(10)\nfirst = s.heal(4)\nreturn [first, s.heal(100)]',
        'const s = new Soldier("Ada", 30, 5); s.takeDamage(10)\nconst first = s.heal(4)\nreturn [first, s.heal(100)]',
        [24, 30],
      ),
      refused(
        "a fallen soldier can't strike, and nobody is hurt",
        { setup: 'a = Soldier("Ada", 30, 5); b = Soldier("Bo", 20, 4); b.take_damage(99)', act: 'b.strike(a)', then: 'return [err, a.hp]' },
        { setup: 'const a = new Soldier("Ada", 30, 5); const b = new Soldier("Bo", 20, 4); b.takeDamage(99)', act: 'b.strike(a)', then: 'return [err, a.hp]' },
        ['error', 30],
      ),
      refused(
        "a fallen soldier can't be struck again",
        { setup: 'a = Soldier("Ada", 30, 5); b = Soldier("Bo", 20, 4); b.take_damage(99)', act: 'a.strike(b)' },
        { setup: 'const a = new Soldier("Ada", 30, 5); const b = new Soldier("Bo", 20, 4); b.takeDamage(99)', act: 'a.strike(b)' },
      ),
      refused(
        "a fallen soldier can't be healed",
        { setup: 's = Soldier("Ada", 30, 5); s.take_damage(30)', act: 's.heal(10)', then: 'return [err, s.hp]' },
        { setup: 'const s = new Soldier("Ada", 30, 5); s.takeDamage(30)', act: 's.heal(10)', then: 'return [err, s.hp]' },
        ['error', 0],
      ),
      refused('damage can\'t be negative', { setup: 's = Soldier("Ada", 30, 5)', act: 's.take_damage(-5)' }, { setup: 'const s = new Soldier("Ada", 30, 5)', act: 's.takeDamage(-5)' }),
      check(
        'every soldier has their own hp',
        'a = Soldier("Ada", 30, 5); b = Soldier("Bo", 30, 5)\na.take_damage(10)\nreturn [a.hp, b.hp]',
        'const a = new Soldier("Ada", 30, 5); const b = new Soldier("Bo", 30, 5)\na.takeDamage(10)\nreturn [a.hp, b.hp]',
        [20, 30],
      ),
    ],
  }),
  easy({
    id: 'oop-army-2-units',
    title: 'Army 2: Archer, Footman, Cavalry',
    classes: 'Unit,Archer,Footman,Cavalry',
    concepts: { python: ['inheritance', 'super', 'isinstance'], javascript: ['inheritance', 'super', 'isinstance'], php: ['inheritance', 'super', 'isinstance'] },
    statement: [
      'Your army has three kinds of unit: archers, sword-and-shield footmen, and cavalry. They all have a name, hp and an attack, can take damage and can strike, so that part goes in one parent class, Unit. Each kind is a child class that adds only what makes it different.',
      'An Archer has a range. A Footman\'s shield halves every hit it takes. A Cavalry rider\'s first strike is a charge that hits twice as hard. The starter\'s comments give the numbers.',
    ],
    hints: [
      t('class Archer(Unit): its __init__ takes only a name and calls super().__init__(name, "archer", 30, 8).', 'class Archer extends Unit: its constructor takes only a name and calls super(name, "archer", 30, 8).', 'class Archer extends Unit: its constructor takes only a name and calls parent::__construct($name, "archer", 30, 8).'),
      t('Footman overrides take_damage: it halves the amount (amount // 2) and passes that to super().take_damage, so the "never below 0" rule isn\'t written twice.', 'Footman overrides takeDamage: it halves the amount (Math.floor(amount / 2)) and passes that to super.takeDamage, so the "never below 0" rule isn\'t written twice.', 'Footman overrides takeDamage: it halves the amount (intdiv($amount, 2)) and passes that to parent::takeDamage, so the "never below 0" rule isn\'t written twice.'),
      t('For the charge, give Unit a small method strike_power() that returns self.attack, and have strike use it. Cavalry overrides it: double the first time (remember with self.charged = True), normal after.', 'For the charge, give Unit a small method strikePower() that returns this.attack, and have strike use it. Cavalry overrides it: double the first time (remember with this.charged = true), normal after.', 'For the charge, give Unit a small method strikePower() that returns $this->attack, and have strike use it. Cavalry overrides it: double the first time (remember with $this->charged = true), normal after.'),
    ],
    starters: starter([], 'units'),
    answer: answer(['units']),
    design: [
      'Inheritance fits here because each kind really "is a" unit: anywhere a Unit works, an Archer works too. Strike doesn\'t need to know which kind it is hitting; it calls take damage, and a Footman answers with its own version. One call, a different behavior per class: that is polymorphism.',
      'The strike power method is a "hook": the parent does the steps every unit shares (check both are alive, then hit), and leaves one small step for a child to change. Overriding a small hook is safer than copying the whole strike method into Cavalry.',
    ],
    tests: [
      check(
        'each kind starts with its own numbers',
        'return [[u.kind, u.hp, u.attack] for u in [Archer("A"), Footman("F"), Cavalry("C")]]',
        'return [new Archer("A"), new Footman("F"), new Cavalry("C")].map((u) => [u.kind, u.hp, u.attack])',
        [
          ['archer', 30, 8],
          ['footman', 50, 6],
          ['cavalry', 40, 7],
        ],
        'return array_map(fn($u) => [$u->kind, $u->hp, $u->attack], [new Archer("A"), new Footman("F"), new Cavalry("C")]);',
      ),
      check(
        'describe works for every kind',
        'f = Footman("Bo"); f.take_damage(10)\nreturn [Archer("Ada").describe(), f.describe(), Cavalry("Cy").describe()]',
        'const f = new Footman("Bo"); f.takeDamage(10)\nreturn [new Archer("Ada").describe(), f.describe(), new Cavalry("Cy").describe()]',
        ['Ada the archer, 30/30 hp', 'Bo the footman, 45/50 hp', 'Cy the cavalry, 40/40 hp'],
      ),
      check('only archers have a range', 'return Archer("Ada").range', 'return new Archer("Ada").range', 3),
      check("a footman's shield halves a hit, rounded down", 'f = Footman("Bo")\nreturn [f.take_damage(9), f.take_damage(1)]', 'const f = new Footman("Bo")\nreturn [f.takeDamage(9), f.takeDamage(1)]', [46, 46]),
      check('an arrow hits a footman for half', 'a = Archer("Ada"); f = Footman("Bo")\nreturn a.strike(f)', 'const a = new Archer("Ada"); const f = new Footman("Bo")\nreturn a.strike(f)', 46),
      check(
        "cavalry's first strike is a charge, then normal",
        'c = Cavalry("Cy"); a = Archer("Ada")\nfirst = c.strike(a)\nreturn [first, c.strike(a)]',
        'const c = new Cavalry("Cy"); const a = new Archer("Ada")\nconst first = c.strike(a)\nreturn [first, c.strike(a)]',
        [16, 9],
      ),
      check('the shield halves a charge too', 'return Cavalry("Cy").strike(Footman("Bo"))', 'return new Cavalry("Cy").strike(new Footman("Bo"))', 43),
      check(
        'every kind is a Unit, and the kinds are different',
        'a = Archer("Ada")\nreturn [isinstance(a, Unit), isinstance(Footman("Bo"), Unit), isinstance(Cavalry("Cy"), Unit), isinstance(a, Footman)]',
        'const a = new Archer("Ada")\nreturn [a instanceof Unit, new Footman("Bo") instanceof Unit, new Cavalry("Cy") instanceof Unit, a instanceof Footman]',
        [true, true, true, false],
      ),
      refused(
        "a fallen unit can't strike",
        { setup: 'a = Archer("Ada"); f = Footman("Bo"); a.take_damage(30)', act: 'a.strike(f)', then: 'return [err, f.hp]' },
        { setup: 'const a = new Archer("Ada"); const f = new Footman("Bo"); a.takeDamage(30)', act: 'a.strike(f)', then: 'return [err, f.hp]' },
        ['error', 50],
      ),
      check(
        'each rider charges once, on their own',
        'c1 = Cavalry("Cy"); c2 = Cavalry("Di"); c1.strike(Archer("X"))\nreturn [c1.strike(Archer("Y")), c2.strike(Archer("Z"))]',
        'const c1 = new Cavalry("Cy"); const c2 = new Cavalry("Di"); c1.strike(new Archer("X"))\nreturn [c1.strike(new Archer("Y")), c2.strike(new Archer("Z"))]',
        [23, 16],
      ),
    ],
  }),
  easy({
    id: 'oop-army-3-barracks',
    title: 'Army 3: The Barracks',
    classes: 'Archer,Footman,Cavalry,Barracks',
    concepts: { python: ['instance-vs-class', 'dicts', 'raise-errors'], javascript: ['instance-vs-class', 'map-vs-object', 'raise-errors'], php: ['instance-vs-class', 'dicts', 'raise-errors'] },
    statement: [
      'Armies are trained, not conjured. A Barracks has gold, and trains units on your orders: "train an archer called Ada". Each kind has a price, and the price list is the same for every barracks in the kingdom, so it belongs to the class, not to each barracks.',
      'The unit classes from Army 2 are given above. Write Barracks below them.',
    ],
    hints: [
      t('Put COSTS = {"archer": 50, ...} in the class body, outside __init__, and read it as Barracks.COSTS. Gold goes in __init__, because each barracks has its own.', 'Put static COSTS = { archer: 50, ... } in the class body and read it as Barracks.COSTS. Gold goes in the constructor, because each barracks has its own.', 'Put public const COSTS = ["archer" => 50, ...] in the class and read it as self::COSTS. Gold goes in the constructor, because each barracks has its own.'),
      t('A class is a value you can store, so a second dict {"archer": Archer, ...} turns the kind into the class; then Barracks.KINDS[kind](name) makes the unit. No if/elif chain needed.', 'A class is a value you can store, so a second object { archer: Archer, ... } turns the kind into the class; then new Barracks.KINDS[kind](name) makes the unit. No if/else chain needed.', 'Store class names: ["archer" => Archer::class, ...]. Then $class = self::KINDS[$kind]; new $class($name) makes the unit. No if/else chain needed.'),
      'Check both refusals (unknown kind, not enough gold) before taking any gold, so a refused order leaves everything as it was.',
    ],
    starters: starter(['units'], 'barracks'),
    answer: answer(['units', 'barracks']),
    design: [
      'A method that decides which class to make and hands back the object is called a factory. The rest of the program says "train an archer" and never needs to know the Archer class exists.',
      'The lookup table makes adding a new kind of unit a one-line change (one entry in each table), where an if/elif chain would grow a branch for every kind. Interviewers often ask "what if we add a new unit type?" to see this.',
    ],
    tests: [
      check(
        'training makes the right kind of unit and pays for it',
        'b = Barracks(500)\nu = b.train("archer", "Ada")\nreturn [isinstance(u, Archer), u.name, b.gold]',
        'const b = new Barracks(500)\nconst u = b.train("archer", "Ada")\nreturn [u instanceof Archer, u.name, b.gold]',
        [true, 'Ada', 450],
      ),
      check(
        'each kind has its own price',
        'b = Barracks(500)\nf = b.train("footman", "Bo"); c = b.train("cavalry", "Cy")\nreturn [isinstance(f, Footman), isinstance(c, Cavalry), b.gold]',
        'const b = new Barracks(500)\nconst f = b.train("footman", "Bo"); const c = b.train("cavalry", "Cy")\nreturn [f instanceof Footman, c instanceof Cavalry, b.gold]',
        [true, true, 340],
      ),
      check(
        'the price list belongs to the class',
        'return [Barracks.COSTS["archer"], Barracks.COSTS["footman"], Barracks.COSTS["cavalry"]]',
        'return [Barracks.COSTS["archer"], Barracks.COSTS["footman"], Barracks.COSTS["cavalry"]]',
        [50, 60, 100],
        'return [Barracks::COSTS["archer"], Barracks::COSTS["footman"], Barracks::COSTS["cavalry"]];',
      ),
      refused(
        'not enough gold is refused, and nothing changes',
        { setup: 'b = Barracks(80)', act: 'b.train("cavalry", "Cy")', then: 'return [err, b.gold, b.roster()]' },
        { setup: 'const b = new Barracks(80)', act: 'b.train("cavalry", "Cy")', then: 'return [err, b.gold, b.roster()]' },
        ['error', 80, []],
      ),
      refused(
        'an unknown kind is refused',
        { setup: 'b = Barracks(500)', act: 'b.train("dragon", "Smaug")', then: 'return [err, b.gold]' },
        { setup: 'const b = new Barracks(500)', act: 'b.train("dragon", "Smaug")', then: 'return [err, b.gold]' },
        ['error', 500],
      ),
      check(
        'the roster lists names in training order',
        'b = Barracks(500)\nfor kind, name in [("cavalry", "Cy"), ("archer", "Ada"), ("footman", "Bo")]: b.train(kind, name)\nreturn b.roster()',
        'const b = new Barracks(500)\nfor (const [kind, name] of [["cavalry", "Cy"], ["archer", "Ada"], ["footman", "Bo"]]) b.train(kind, name)\nreturn b.roster()',
        ['Cy', 'Ada', 'Bo'],
        '$b = new Barracks(500);\nforeach ([["cavalry", "Cy"], ["archer", "Ada"], ["footman", "Bo"]] as [$kind, $name]) $b->train($kind, $name);\nreturn $b->roster();',
      ),
      check(
        'count tells how many of a kind',
        'b = Barracks(500)\nb.train("archer", "A1"); b.train("archer", "A2"); b.train("footman", "F1")\nreturn [b.count("archer"), b.count("footman"), b.count("cavalry")]',
        'const b = new Barracks(500)\nb.train("archer", "A1"); b.train("archer", "A2"); b.train("footman", "F1")\nreturn [b.count("archer"), b.count("footman"), b.count("cavalry")]',
        [2, 1, 0],
      ),
      check(
        'every barracks has its own gold',
        'b1 = Barracks(100); b2 = Barracks(100)\nb1.train("archer", "Ada")\nreturn [b1.gold, b2.gold, b2.roster()]',
        'const b1 = new Barracks(100); const b2 = new Barracks(100)\nb1.train("archer", "Ada")\nreturn [b1.gold, b2.gold, b2.roster()]',
        [50, 100, []],
      ),
      check(
        'trained units can fight',
        'b = Barracks(500)\nc = b.train("cavalry", "Cy"); a = b.train("archer", "Ada")\nreturn c.strike(a)',
        'const b = new Barracks(500)\nconst c = b.train("cavalry", "Cy"); const a = b.train("archer", "Ada")\nreturn c.strike(a)',
        16,
      ),
    ],
  }),
  medium({
    id: 'oop-army-4-counters',
    title: 'Army 4: Counters',
    classes: 'Unit,Archer,Footman,Cavalry,Spearman',
    concepts: { python: ['inheritance', 'isinstance', 'super'], javascript: ['inheritance', 'isinstance', 'super'], php: ['inheritance', 'isinstance', 'super'] },
    statement: [
      'Some units are strong against others. Cavalry rides archers down (double damage). A new unit, the Spearman, stops a horse (triple damage against cavalry). Archers shoot spearmen, who wear no armor (double damage). Everyone else hits normally.',
      t(
        'The Army 2 classes are given above. Add a method bonus_against(target) to every unit that says the multiplier, change strike to use it, and write the Spearman class. A Cavalry charge and a counter stack: a charging rider hits an archer for 7 × 2 × 2 = 28.',
        'The Army 2 classes are given above. Add a method bonusAgainst(target) to every unit that says the multiplier, change strike to use it, and write the Spearman class. A Cavalry charge and a counter stack: a charging rider hits an archer for 7 × 2 × 2 = 28.',
        'The Army 2 classes are given above. Add a method bonusAgainst($target) to every unit that says the multiplier, change strike to use it, and write the Spearman class. A Cavalry charge and a counter stack: a charging rider hits an archer for 7 × 2 × 2 = 28.',
      ),
    ],
    hints: [
      t('Unit.bonus_against returns 1. Cavalry, Spearman and Archer each override it, so strike can stay the same for everyone: target.take_damage(self.strike_power() * self.bonus_against(target)).', 'Unit\'s bonusAgainst returns 1. Cavalry, Spearman and Archer each override it, so strike can stay the same for everyone: target.takeDamage(this.strikePower() * this.bonusAgainst(target)).', 'Unit\'s bonusAgainst returns 1. Cavalry, Spearman and Archer each override it, so strike can stay the same for everyone: $target->takeDamage($this->strikePower() * $this->bonusAgainst($target)).'),
      t('Inside Cavalry: return 2 if isinstance(target, Archer) else 1.', 'Inside Cavalry: return target instanceof Archer ? 2 : 1', 'Inside Cavalry: return $target instanceof Archer ? 2 : 1;'),
      'Archer\'s bonus mentions Spearman, which is written further down. That\'s fine: the name is only looked up when the method runs, and by then every class exists.',
      'Footman needs no change: its shield halves whatever damage arrives, bonus or not.',
    ],
    starters: starter(['units'], 'counters'),
    answer: answer(['counters']),
    design: [
      'Each unit knows its own strengths. Strike never asks "what kind am I?" with a long if/else; each class answers bonus against for itself. Adding a new unit means adding a class, without editing strike. That idea, open to new kinds without changing old code, is called the open/closed principle.',
      'The trade-off: every counter is spread over the classes. If a game had dozens of matchups, a single table (attacker kind, target kind) → multiplier would be easier to read and balance. Saying that out loud in an interview shows you see both designs.',
    ],
    tests: [
      check(
        'a spearman is a unit with its own numbers',
        's = Spearman("Sam")\nreturn [s.kind, s.hp, s.attack, isinstance(s, Unit), s.describe()]',
        'const s = new Spearman("Sam")\nreturn [s.kind, s.hp, s.attack, s instanceof Unit, s.describe()]',
        ['spearman', 45, 5, true, 'Sam the spearman, 45/45 hp'],
      ),
      check(
        'the counter table',
        'a, f, c, s = Archer("A"), Footman("F"), Cavalry("C"), Spearman("S")\nreturn [c.bonus_against(a), s.bonus_against(c), a.bonus_against(s), a.bonus_against(c), c.bonus_against(s), f.bonus_against(a), s.bonus_against(a)]',
        'const a = new Archer("A"); const f = new Footman("F"); const c = new Cavalry("C"); const s = new Spearman("S")\nreturn [c.bonusAgainst(a), s.bonusAgainst(c), a.bonusAgainst(s), a.bonusAgainst(c), c.bonusAgainst(s), f.bonusAgainst(a), s.bonusAgainst(a)]',
        [2, 3, 2, 1, 1, 1, 1],
      ),
      check(
        'a charging rider hits an archer four times as hard, then twice',
        'c = Cavalry("Cy"); a = Archer("Ada")\nfirst = c.strike(a)\nreturn [first, c.strike(a)]',
        'const c = new Cavalry("Cy"); const a = new Archer("Ada")\nconst first = c.strike(a)\nreturn [first, c.strike(a)]',
        [2, 0],
      ),
      check('a spearman stops cavalry', 'return Spearman("Sam").strike(Cavalry("Cy"))', 'return new Spearman("Sam").strike(new Cavalry("Cy"))', 25),
      check('arrows hit spearmen twice as hard', 'return Archer("Ada").strike(Spearman("Sam"))', 'return new Archer("Ada").strike(new Spearman("Sam"))', 29),
      check(
        'no bonus where there is no counter',
        'return [Archer("A").strike(Cavalry("C")), Spearman("S").strike(Archer("A")), Footman("F").strike(Spearman("S"))]',
        'return [new Archer("A").strike(new Cavalry("C")), new Spearman("S").strike(new Archer("A")), new Footman("F").strike(new Spearman("S"))]',
        [32, 25, 39],
      ),
      check(
        'a charge into spearmen gets no bonus',
        'return Cavalry("Cy").strike(Spearman("Sam"))',
        'return new Cavalry("Cy").strike(new Spearman("Sam"))',
        31,
      ),
      check("the footman's shield still works", 'return [Archer("A").strike(Footman("F")), Cavalry("C").strike(Footman("G"))]', 'return [new Archer("A").strike(new Footman("F")), new Cavalry("C").strike(new Footman("G"))]', [46, 43]),
      refused(
        "a fallen spearman can't strike",
        { setup: 's = Spearman("Sam"); c = Cavalry("Cy"); s.take_damage(45)', act: 's.strike(c)', then: 'return [err, c.hp]' },
        { setup: 'const s = new Spearman("Sam"); const c = new Cavalry("Cy"); s.takeDamage(45)', act: 's.strike(c)', then: 'return [err, c.hp]' },
        ['error', 40],
      ),
    ],
  }),
  medium({
    id: 'oop-army-5-squad',
    title: 'Army 5: Squads',
    classes: 'Archer,Footman,Cavalry,Spearman,Squad',
    concepts: { python: ['composition', 'single-responsibility', 'raise-errors'], javascript: ['composition', 'single-responsibility', 'raise-errors'], php: ['composition', 'single-responsibility', 'raise-errors'] },
    statement: [
      'A general commands squads, not single soldiers. A Squad holds units in marching order. The unit at the front (the first one still alive) is the one the enemy hits. When a squad attacks, each of its living units strikes the enemy\'s front unit in turn, and when that unit falls, the next one steps up.',
      'The unit classes from Army 4 are given above. Write Squad below them.',
    ],
    hints: [
      t('A squad keeps self.units, a list of Unit objects. It isn\'t a Unit itself: a squad "has" units, so this is composition, not inheritance.', 'A squad keeps this.units, an array of Unit objects. It isn\'t a Unit itself: a squad "has" units, so this is composition, not inheritance.', 'A squad keeps $this->units, an array of Unit objects. It isn\'t a Unit itself: a squad "has" units, so this is composition, not inheritance.'),
      'front() walks the units and returns the first one that is alive. alive(), strength() and defeated() can all lean on is alive (and defeated can just ask front).',
      'In attack, ask enemy.front() again before every strike: the last strike may have felled the front unit. If it gives nothing back, the enemy is defeated and the attack is over.',
      t('Squad doesn\'t work out damage. It calls unit.strike(target), and the unit applies its own charge and counters.', 'Squad doesn\'t work out damage. It calls unit.strike(target), and the unit applies its own charge and counters.', 'Squad doesn\'t work out damage. It calls $unit->strike($target), and the unit applies its own charge and counters.'),
    ],
    starters: starter(['counters'], 'squad'),
    answer: answer(['counters', 'squad']),
    design: [
      'Squad knows order and who\'s standing; Unit knows damage. Neither does the other\'s job, so a change to the counter rules never touches Squad. That is the single responsibility principle.',
      'The squad holds the very same unit objects you made, not copies. A unit hurt in the squad\'s battle is hurt everywhere you look at it, which is why the visualizer draws each unit once and points to it.',
    ],
    tests: [
      check(
        'units join in order',
        `${PY_SQUADS}\nreturn [red.alive(), blue.alive(), red.front().name]`,
        `${JS_SQUADS}\nreturn [red.alive(), blue.alive(), red.front().name]`,
        [
          ['Cy', 'Ada'],
          ['Bo', 'Sam'],
          'Cy',
        ],
      ),
      check('add says how big the squad is', 's = Squad("Red")\nreturn [s.add(Archer("A")), s.add(Footman("F"))]', 'const s = new Squad("Red")\nreturn [s.add(new Archer("A")), s.add(new Footman("F"))]', [1, 2]),
      check(
        'the front skips the fallen, and strength counts only the living',
        `${PY_SQUADS}\ncy.take_damage(99)\nreturn [red.front().name, red.alive(), red.strength(), blue.strength()]`,
        `${JS_SQUADS}\ncy.takeDamage(99)\nreturn [red.front().name, red.alive(), red.strength(), blue.strength()]`,
        ['Ada', ['Ada'], 8, 13],
      ),
      check(
        'an attack hits the front unit, with charges and counters',
        `${PY_SQUADS}\nfallen = red.attack(blue)\nreturn [fallen, blue.alive(), sam.hp]`,
        `${JS_SQUADS}\nconst fallen = red.attack(blue)\nreturn [fallen, blue.alive(), sam.hp]`,
        [1, ['Sam'], 45],
      ),
      check(
        'the next unit steps up when the front falls',
        'red = Squad("Red")\nfor u in [Cavalry("C1"), Cavalry("C2"), Archer("Ada")]: red.add(u)\nblue = Squad("Blue"); x = Archer("X"); y = Archer("Y"); blue.add(x); blue.add(y)\nfallen = red.attack(blue)\nreturn [fallen, x.hp, y.hp]',
        'const red = new Squad("Red")\nfor (const u of [new Cavalry("C1"), new Cavalry("C2"), new Archer("Ada")]) red.add(u)\nconst blue = new Squad("Blue"); const x = new Archer("X"); const y = new Archer("Y"); blue.add(x); blue.add(y)\nconst fallen = red.attack(blue)\nreturn [fallen, x.hp, y.hp]',
        [1, 0, 22],
      ),
      check(
        'an attack stops once the enemy is defeated',
        'red = Squad("Red")\nfor u in [Cavalry("C1"), Cavalry("C2"), Archer("Ada")]: red.add(u)\nblue = Squad("Blue"); x = Archer("X"); x.take_damage(10); blue.add(x)\nfallen = red.attack(blue)\nreturn [fallen, blue.defeated(), red.units[0].charged, red.units[1].charged]',
        'const red = new Squad("Red")\nfor (const u of [new Cavalry("C1"), new Cavalry("C2"), new Archer("Ada")]) red.add(u)\nconst blue = new Squad("Blue"); const x = new Archer("X"); x.takeDamage(10); blue.add(x)\nconst fallen = red.attack(blue)\nreturn [fallen, blue.defeated(), red.units[0].charged, red.units[1].charged]',
        [1, true, true, false],
      ),
      check(
        'attacking a defeated squad does nothing',
        `${PY_SQUADS}\nbo.take_damage(99); sam.take_damage(99)\nreturn [blue.defeated(), red.attack(blue), blue.front(), cy.charged]`,
        `${JS_SQUADS}\nbo.takeDamage(99); sam.takeDamage(99)\nreturn [blue.defeated(), red.attack(blue), blue.front(), cy.charged]`,
        [true, 0, null, false],
      ),
      check('a new squad is defeated until someone joins', 's = Squad("Red")\nfirst = s.defeated()\ns.add(Footman("F"))\nreturn [first, s.defeated()]', 'const s = new Squad("Red")\nconst first = s.defeated()\ns.add(new Footman("F"))\nreturn [first, s.defeated()]', [true, false]),
      refused(
        "the same unit can't join twice",
        { setup: 's = Squad("Red"); a = Archer("Ada"); s.add(a)', act: 's.add(a)', then: 'return [err, s.alive()]' },
        { setup: 'const s = new Squad("Red"); const a = new Archer("Ada"); s.add(a)', act: 's.add(a)', then: 'return [err, s.alive()]' },
        ['error', ['Ada']],
      ),
      refused(
        "a fallen unit can't join",
        { setup: 's = Squad("Red"); a = Archer("Ada"); a.take_damage(30)', act: 's.add(a)', then: 'return [err, s.alive(), s.defeated()]' },
        { setup: 'const s = new Squad("Red"); const a = new Archer("Ada"); a.takeDamage(30)', act: 's.add(a)', then: 'return [err, s.alive(), s.defeated()]' },
        ['error', [], true],
      ),
      check(
        'two units with the same name are still two units',
        's = Squad("Red")\ns.add(Archer("Ada")); s.add(Archer("Ada"))\nreturn s.alive()',
        'const s = new Squad("Red")\ns.add(new Archer("Ada")); s.add(new Archer("Ada"))\nreturn s.alive()',
        ['Ada', 'Ada'],
      ),
    ],
  }),
  medium({
    id: 'oop-army-6-battle',
    title: 'Army 6: The Battle',
    classes: 'Archer,Footman,Cavalry,Spearman,Squad,Battle',
    concepts: {
      python: ['nouns-and-verbs', 'single-responsibility', 'composition'],
      javascript: ['nouns-and-verbs', 'single-responsibility', 'composition'],
      php: ['nouns-and-verbs', 'single-responsibility', 'composition'],
    },
    statement: [
      'The interview question: "You are a general. Two squads meet on a field. The attacking squad strikes first, then the defenders strike back, round after round, until one squad has no one left standing. Report who won and keep a short log of each round. If the battle drags on too long, call it a draw."',
      'The units and Squad from Army 5 are given above. Write Battle: it doesn\'t hit anyone itself; it runs the rounds, decides when the battle is over, and keeps the record.',
    ],
    hints: [
      'Nouns: battle, squad, round, log, winner. Battle and Squad are classes; the log is a list of strings, the winner a name, rounds a number. Verb: fight.',
      'A round: the attacker attacks; if the defender is defeated, the attacker has won. Otherwise the defender attacks back; if the attacker is defeated now, the defender has won. Log the round either way, then stop if someone won.',
      t('Keep the result in self.winner (None while the battle goes on), so a second fight() can see the battle is over and refuse.', 'Keep the result in this.winner (null while the battle goes on), so a second fight() can see the battle is over and refuse.', 'Keep the result in $this->winner (null while the battle goes on), so a second fight() can see the battle is over and refuse.'),
      t('max_rounds is how many more rounds this fight may take: for _ in range(max_rounds). rounds keeps counting across calls, so after a draw the battle can go on.', 'maxRounds is how many more rounds this fight may take: for (let i = 0; i < maxRounds; i++). rounds keeps counting across calls, so after a draw the battle can go on.', '$maxRounds is how many more rounds this fight may take: for ($i = 0; $i < $maxRounds; $i++). rounds keeps counting across calls, so after a draw the battle can go on.'),
    ],
    starters: starter(['counters', 'squad'], 'battle'),
    answer: answer(['counters', 'squad', 'battle']),
    design: [
      'Three levels, each with one job: a Unit knows how to hit and be hit, a Squad knows its marching order, and a Battle knows the rules of the fight. Battle is the coordinator, like the Port in the port question: it only asks the squads to attack and whether they are defeated.',
      'Good questions to ask the interviewer: does the attacker always go first? Can units heal or retreat between rounds? What counts as a draw? Each answer becomes a rule in fight and a test. Things you could offer to add next: a Barracks that refills a squad, morale that makes a squad flee, or a General who orders which squad attacks.',
    ],
    tests: [
      check(
        'a strong squad wins in one round',
        `${squadOf('Red', ['Cavalry:C1', 'Cavalry:C2']).python}\n${squadOf('Blue', ['Archer:X']).python}\nb = Battle(red, blue)\nreturn [b.fight(), b.rounds, b.log]`,
        `${squadOf('Red', ['Cavalry:C1', 'Cavalry:C2']).javascript}\n${squadOf('Blue', ['Archer:X']).javascript}\nconst b = new Battle(red, blue)\nreturn [b.fight(), b.rounds, b.log]`,
        ['Red', 1, ['round 1: Red 2, Blue 0']],
      ),
      check(
        'the defenders can win',
        `${squadOf('Red', ['Archer:Ada']).python}\n${squadOf('Blue', ['Cavalry:Cy']).python}\nb = Battle(red, blue)\nreturn [b.fight(), b.rounds, b.log]`,
        `${squadOf('Red', ['Archer:Ada']).javascript}\n${squadOf('Blue', ['Cavalry:Cy']).javascript}\nconst b = new Battle(red, blue)\nreturn [b.fight(), b.rounds, b.log]`,
        ['Blue', 2, ['round 1: Red 1, Blue 1', 'round 2: Red 0, Blue 1']],
      ),
      check(
        'the log tells the story, round by round',
        `${squadOf('Red', ['Cavalry:Cy', 'Spearman:Sam', 'Archer:Ada']).python}\n${squadOf('Blue', ['Footman:Bo', 'Archer:Al']).python}\nb = Battle(red, blue)\nreturn [b.fight(), b.rounds, b.log[0], b.log[-1]]`,
        `${squadOf('Red', ['Cavalry:Cy', 'Spearman:Sam', 'Archer:Ada']).javascript}\n${squadOf('Blue', ['Footman:Bo', 'Archer:Al']).javascript}\nconst b = new Battle(red, blue)\nreturn [b.fight(), b.rounds, b.log[0], b.log[b.log.length - 1]]`,
        ['Blue', 9, 'round 1: Red 3, Blue 2', 'round 9: Red 0, Blue 1'],
        `$red = new Squad("Red");\nforeach ([new Cavalry("Cy"), new Spearman("Sam"), new Archer("Ada")] as $u) $red->add($u);\n$blue = new Squad("Blue");\nforeach ([new Footman("Bo"), new Archer("Al")] as $u) $blue->add($u);\n$b = new Battle($red, $blue);\nreturn [$b->fight(), $b->rounds, $b->log[0], $b->log[count($b->log) - 1]];`,
      ),
      check(
        'too many rounds is a draw, and the battle can go on',
        `${squadOf('Red', ['Footman:F1']).python}\n${squadOf('Blue', ['Footman:F2']).python}\nb = Battle(red, blue)\nfirst = b.fight(3)\nreturn [first, b.rounds, len(b.log), b.fight(), b.rounds]`,
        `${squadOf('Red', ['Footman:F1']).javascript}\n${squadOf('Blue', ['Footman:F2']).javascript}\nconst b = new Battle(red, blue)\nconst first = b.fight(3)\nreturn [first, b.rounds, b.log.length, b.fight(), b.rounds]`,
        ['draw', 3, 3, 'Red', 17],
        `$red = new Squad("Red");\n$red->add(new Footman("F1"));\n$blue = new Squad("Blue");\n$blue->add(new Footman("F2"));\n$b = new Battle($red, $blue);\n$first = $b->fight(3);\nreturn [$first, $b->rounds, count($b->log), $b->fight(), $b->rounds];`,
      ),
      check(
        'counters decide battles: spearmen stop a cavalry charge',
        `${squadOf('Red', ['Cavalry:C1', 'Cavalry:C2']).python}\n${squadOf('Blue', ['Spearman:S1', 'Spearman:S2']).python}\nb = Battle(red, blue)\nreturn [b.fight(), blue.alive()]`,
        `${squadOf('Red', ['Cavalry:C1', 'Cavalry:C2']).javascript}\n${squadOf('Blue', ['Spearman:S1', 'Spearman:S2']).javascript}\nconst b = new Battle(red, blue)\nreturn [b.fight(), blue.alive()]`,
        ['Blue', ['S2']],
      ),
      refused(
        "a battle that's won can't be fought again",
        { setup: `${squadOf('Red', ['Cavalry:C1', 'Cavalry:C2']).python}\n${squadOf('Blue', ['Archer:X']).python}\nb = Battle(red, blue); b.fight()`, act: 'b.fight()', then: 'return [err, b.rounds]' },
        { setup: `${squadOf('Red', ['Cavalry:C1', 'Cavalry:C2']).javascript}\n${squadOf('Blue', ['Archer:X']).javascript}\nconst b = new Battle(red, blue); b.fight()`, act: 'b.fight()', then: 'return [err, b.rounds]' },
        ['error', 1],
      ),
      refused("a squad can't fight itself", { setup: squadOf('Red', ['Archer:Ada']).python, act: 'Battle(red, red)' }, { setup: squadOf('Red', ['Archer:Ada']).javascript, act: 'new Battle(red, red)' }),
      refused(
        'both squads need someone standing',
        { setup: `${squadOf('Red', ['Archer:Ada']).python}\nblue = Squad("Blue")`, act: 'Battle(red, blue)' },
        { setup: `${squadOf('Red', ['Archer:Ada']).javascript}\nconst blue = new Squad("Blue")`, act: 'new Battle(red, blue)' },
      ),
      check(
        'a new battle has no rounds yet',
        `${squadOf('Red', ['Archer:Ada']).python}\n${squadOf('Blue', ['Archer:Bo']).python}\nb = Battle(red, blue)\nreturn [b.rounds, b.log]`,
        `${squadOf('Red', ['Archer:Ada']).javascript}\n${squadOf('Blue', ['Archer:Bo']).javascript}\nconst b = new Battle(red, blue)\nreturn [b.rounds, b.log]`,
        [0, []],
      ),
    ],
  }),
]

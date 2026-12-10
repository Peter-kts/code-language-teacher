red = Squad("Red")
for unit in [Cavalry("Cy"), Spearman("Sam"), Archer("Ada")]:
    red.add(unit)
blue = Squad("Blue")
for unit in [Footman("Bo"), Archer("Al")]:
    blue.add(unit)
battle = Battle(red, blue)
print(battle.fight())
for line in battle.log:
    print(line)

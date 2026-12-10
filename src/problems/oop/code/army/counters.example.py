ada = Archer("Ada")
cy = Cavalry("Cy")
sam = Spearman("Sam")
cy.strike(ada)
sam.strike(cy)
ada.strike(sam)
for unit in [ada, cy, sam]:
    print(unit.describe())

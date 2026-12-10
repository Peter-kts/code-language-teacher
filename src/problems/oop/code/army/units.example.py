ada = Archer("Ada")
bo = Footman("Bo")
cy = Cavalry("Cy")
ada.strike(bo)
cy.strike(ada)
cy.strike(ada)
for unit in [ada, bo, cy]:
    print(unit.describe())

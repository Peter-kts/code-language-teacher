camp = Barracks(300)
camp.train("archer", "Ada")
camp.train("cavalry", "Cy")
print(camp.roster(), camp.gold, camp.count("archer"))

const camp = new Barracks(300)
camp.train("archer", "Ada")
camp.train("cavalry", "Cy")
console.log(camp.roster(), camp.gold, camp.count("archer"))

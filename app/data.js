// Cakrawala — every figure the site shows. BPS (Badan Pusat Statistik) and Bank Indonesia, 2024 releases;
// rounded. One record per line: [name, island group, population (millions), HDI x100, GDP per capita (thousand USD)].
export const provinces = [
["Aceh","Sumatra",5.47,72.2,2.4],
["North Sumatra","Sumatra",15.39,74.1,2.7],
["West Sumatra","Sumatra",5.69,74.8,2.6],
["Riau","Sumatra",6.71,74.0,5.1],
["Jambi","Sumatra",3.68,72.8,2.6],
["South Sumatra","Sumatra",8.83,73.0,2.8],
["Bengkulu","Sumatra",2.09,72.1,2.2],
["Lampung","Sumatra",9.19,72.3,2.1],
["Bangka Belitung","Sumatra",1.51,73.1,3.2],
["Riau Islands","Sumatra",2.16,76.2,6.2],
["Jakarta","Java",10.78,83.1,19.6],
["West Java","Java",51.00,74.5,3.3],
["Central Java","Java",37.99,74.8,2.6],
["Yogyakarta","Java",3.75,79.6,2.5],
["East Java","Java",42.05,74.3,3.1],
["Banten","Java",12.35,75.1,4.0],
["Bali","Bali & Nusa Tenggara",4.37,77.1,4.4],
["West Nusa Tenggara","Bali & Nusa Tenggara",5.60,71.2,1.9],
["East Nusa Tenggara","Bali & Nusa Tenggara",5.51,67.8,1.4],
["West Kalimantan","Kalimantan",5.69,71.0,2.7],
["Central Kalimantan","Kalimantan",2.77,71.9,3.4],
["South Kalimantan","Kalimantan",4.25,72.6,3.0],
["East Kalimantan","Kalimantan",3.85,77.8,8.2],
["North Kalimantan","Kalimantan",0.74,74.2,7.4],
["North Sulawesi","Sulawesi",2.72,75.6,3.6],
["Central Sulawesi","Sulawesi",3.10,70.3,2.9],
["South Sulawesi","Sulawesi",9.34,74.1,3.2],
["Southeast Sulawesi","Sulawesi",2.74,71.4,2.6],
["Gorontalo","Sulawesi",1.20,70.1,2.1],
["West Sulawesi","Sulawesi",1.48,68.9,1.9],
["Maluku","Maluku",1.93,72.4,2.3],
["North Maluku","Maluku",1.34,70.7,2.4],
["West Papua","Papua",1.17,67.6,3.4],
["Papua","Papua",1.04,65.4,3.9],
["Southwest Papua","Papua",0.62,66.1,2.8],
["Central Papua","Papua",1.47,66.5,2.2],
["Highland Papua","Papua",1.49,66.9,1.7],
["South Papua","Papua",0.54,66.3,2.0],
];
// Island group, population (millions), accent colour. The seven sum to the national 281.6 million.
export const regions = [
["Java",151.6,"#0d6d6b"],
["Sumatra",60.0,"#1f8a86"],
["Sulawesi",20.3,"#b8860b"],
["Kalimantan",17.3,"#c1440e"],
["Bali & Nusa Tenggara",15.5,"#7d8f3f"],
["Maluku",3.3,"#5b6472"],
["Papua",13.6,"#8a5a8f"],
];
// Real GDP growth, per cent at constant prices.
export const growth = [
["2015",4.88],
["2016",5.03],
["2017",5.07],
["2018",5.17],
["2019",5.02],
["2020",-2.07],
["2021",3.70],
["2022",5.31],
["2023",5.05],
["2024",5.03],
];
// Share of GDP at current prices, 2024, per cent.
export const sectors = [
["Manufacturing",19.2],
["Wholesale and retail trade",12.9],
["Agriculture, forestry, fishing",12.6],
["Mining and quarrying",10.6],
["Construction",9.9],
["Transport and storage",5.6],
["Finance and insurance",4.5],
["Information and communication",3.9],
["Other services",20.8],
];
// Consumer price inflation, year on year, per cent.
export const inflation = [
["2020",1.68],
["2021",1.87],
["2022",5.51],
["2023",2.61],
["2024",1.57],
];
// Trade in goods, billion US dollars: [year, exports, imports].
export const trade = [
["2020",163.3,141.6],
["2021",231.6,196.2],
["2022",291.9,237.5],
["2023",258.8,221.9],
["2024",264.7,233.7],
];
// Ten largest export commodities, 2024, billion US dollars.
export const commodities = [
["Coal",33.0],
["Palm oil",26.0],
["Ferroalloys",14.5],
["Natural gas",8.6],
["Copper",7.9],
["Nickel",6.4],
["Machinery",5.2],
["Rubber",4.1],
["Pulp and paper",3.9],
["Coffee",1.3],
];
// Six largest export partners, share of total exports, per cent.
export const partners = [
["China",25.0],
["United States",10.2],
["Japan",7.6],
["India",6.8],
["Singapore",6.1],
["Malaysia",4.4],
];
// Population growth, per cent a year, by decade.
export const decades = [
["1970s",2.1],
["1980s",2.4],
["1990s",2.0],
["2000s",1.5],
["2010s",1.2],
["2015–19",0.9],
["2020–24",0.8],
];
// Age structure, share of population, per cent.
export const ageStructure = [
["0–14",24.6,"#0d6d6b"],
["15–64",69.4,"#b8860b"],
["65+",6.0,"#c1440e"],
];
// Eight densest provinces, people per square kilometre.
export const density = [
["Jakarta",16060],
["West Java",1450],
["Banten",1310],
["Central Java",1170],
["Yogyakarta",1160],
["East Java",880],
["Bali",750],
["Lampung",270],
];
export const national = { population: 281.6, gdp: 1.40, gdpPerCapita: 4960, life: 71.9, growth: 5.03, inflation: 1.57 };

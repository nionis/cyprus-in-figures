// Every number the figures use, from CYSTAT, "Cyprus in Figures 2026".
// `page` is the printed page number (PDF page = page + 2). Values not listed here are calculated.

export const PDF = 'https://library.cystat.gov.cy/NEW/CYPRUS_IN_FIGURES-2026-EN-291226.pdf';

export const population = {
  page: 6,
  total2020: 914.5, // thousands, end of year
  total2025: 997.4,
  men: 490.2,
  women: 507.2,
  ages: [
    { name: '0 to 14', share: 15.0 },
    { name: '15 to 64', share: 66.2 },
    { name: '65 and over', share: 18.9 },
  ],
  districts: [
    { name: 'Lefkosia', thousands: 373.8 },
    { name: 'Ammochostos', thousands: 60.2 },
    { name: 'Larnaka', thousands: 167.8 },
    { name: 'Lemesos', thousands: 284.7 },
    { name: 'Pafos', thousands: 110.9 },
  ],
};

export const migration = { page: 7, net: 11966 };
export const vitals = { page: 8, births: 9257, deaths: 6828 };

export const temperature = {
  page: 5,
  months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  actual: [17.4, 14.0, 21.4, 21.9, 27.3, 32.2, 34.5, 34.4, 31.6, 26.6, 24.8, 17.4],
  normal: [14.2, 14.5, 17.3, 21.5, 25.8, 29.9, 32.6, 32.7, 30.1, 26.1, 20.4, 16.1],
  year: 25.3,
  yearNormal: 23.4,
};

export const industries = {
  page: 16, // gross value added at current prices, €mn
  totalGva2025: 34335.9,
  rows: [
    { name: 'Information and communication', short: 'ICT', from: 1730.9, to: 4637.9, tone: 'copper' },
    { name: 'Wholesale and retail trade', short: 'Trade', from: 2160.5, to: 3950.7 },
    { name: 'Real estate', short: 'Real estate', from: 2147.8, to: 3227.7 },
    { name: 'Finance and insurance', short: 'Finance', from: 2047.7, to: 3103.7 },
    { name: 'Public administration', short: 'Public admin', from: 1865.4, to: 2597.6 },
    { name: 'Professional services', short: 'Professional', from: 1801.2, to: 2557.5 },
    { name: 'Hotels and restaurants', short: 'Hotels', from: 444.2, to: 2321.4, tone: 'malachite' },
  ],
};

export const prices = {
  page: 20, // consumer price index for 2020, 2025 = 100
  items: [
    { name: 'Housing and energy', index2020: 73.14 },
    { name: 'Restaurants and hotels', index2020: 78.61 },
    { name: 'Transport', index2020: 82.26 },
    { name: 'Recreation', index2020: 82.96 },
    { name: 'Food', index2020: 83.14 },
    { name: 'Miscellaneous', index2020: 87.35 },
    { name: 'Education', index2020: 90.90 },
    { name: 'Insurance and finance', index2020: 91.24 },
    { name: 'Furnishings', index2020: 91.38 },
    { name: 'Alcohol and tobacco', index2020: 94.22 },
    { name: 'Health', index2020: 94.40 },
    { name: 'Information and communication', index2020: 100.49 },
    { name: 'Clothing', index2020: 101.55 },
  ],
  all: { name: 'All items', index2020: 85.33 },
};

export const debt = {
  page: 18, // % of GDP
  years: [
    { year: 2020, debt: 113.6, balance: -5.6 },
    { year: 2023, debt: 69.6, balance: 1.7 },
    { year: 2024, debt: 60.1, balance: 4.0 },
    { year: 2025, debt: 52.3, balance: 3.6 },
  ],
};

export const tourism = {
  page: 31, // thousands of tourist arrivals, 2025
  total: 4534.1,
  countries: [
    { name: 'United Kingdom', thousands: 1440.0 },
    { name: 'Israel', thousands: 588.8 },
    { name: 'Poland', thousands: 373.8 },
    { name: 'Nordic countries', thousands: 331.4 },
    { name: 'Germany', thousands: 277.9 },
    { name: 'Greece', thousands: 176.5 },
    { name: 'Romania', thousands: 119.5 },
    { name: 'Austria', thousands: 92.6 },
    { name: 'France', thousands: 85.6 },
    { name: 'Switzerland and Liechtenstein', thousands: 72.9 },
    { name: 'Russia', thousands: 63.8 },
  ],
};

export const trade = {
  page: 23, // goods, 2025, €mn
  imports: {
    total: 14025.1,
    partners: [
      { name: 'Greece', value: 2997.9 },
      { name: 'Italy', value: 1010.1 },
      { name: 'China', value: 962.0 },
      { name: 'Germany', value: 805.0 },
      { name: 'Saudi Arabia', value: 674.2 },
      { name: 'Spain', value: 610.5 },
    ],
  },
  exports: {
    total: 5580.3,
    partners: [
      { name: 'Libya', value: 1376.0 },
      { name: 'Lebanon', value: 368.4 },
      { name: 'Greece', value: 348.7 },
      { name: 'United Kingdom', value: 269.8 },
      { name: 'Israel', value: 257.3 },
      { name: 'Sweden', value: 197.0 },
      { name: 'Ship and aircraft stores', value: 381.9 },
    ],
  },
};

export const electricity = {
  page: 28, // production, GWh
  years: [2020, 2023, 2024, 2025],
  solar: [295.6, 830.5, 1108.5, 1333.7],
  wind: [240.4, 208.5, 202.6, 208.2],
  biomass: [60.6, 53.9, 55.3, 58.2],
  conventional: [4252.6, 4236.3, 4396.0, 4292.8],
};

export const water = {
  page: 29, // million cubic metres
  years: [2020, 2022, 2023, 2024],
  surface: [96.4, 87.9, 89.7, 71.4],
  desalinated: [29.8, 53.1, 60.2, 77.2],
  ground: [135.0, 135.0, 135.0, 135.0],
};

export const broadband = {
  page: 36, // % of households with download speed of 100 Mbit/s or more
  years: [2020, 2023, 2024, 2025],
  share: [0.5, 27.2, 59.9, 85.1],
};


// The 27 members in the order of `countries`; `eu` is the EU-27 figure. null = not published.
export const countries = ["Austria","Belgium","Bulgaria","Croatia","Cyprus","Czechia","Denmark","Estonia","Finland","France","Germany","Greece","Hungary","Ireland","Italy","Latvia","Lithuania","Luxembourg","Malta","Netherlands","Poland","Portugal","Romania","Slovakia","Slovenia","Spain","Sweden"];

export const euRows = [
  { id: 'population', page: 38, label: 'Population change per 1,000 people, 2025', unit: '', eu: 1.6,
    values: [2.0, 6.0, -2.2, 0.4, 13.7, 0.6, 5.5, -6.8, 3.0, 3.3, -1.3, -0.6, -5.4, 12.8, 0.0, -8.3, -1.1, 13.1, 24.1, 4.8, -4.5, 3.2, -0.1, -1.9, 2.0, 9.4, 1.7] },
  { id: 'employment', page: 40, label: 'Employment rate, ages 20 to 64, 2025', unit: '%', eu: 76.1,
    values: [72.8, 77.0, 82.9, 79.8, 81.1, 81.7, 80.2, 71.0, 72.4, 75.4, 74.4, 67.6, 81.3, 78.2, 80.0, 73.6, 81.1, 83.6, 83.4, 77.6, 78.8, 79.6, 69.0, 78.3, 78.1, 76.3, 81.8] },
  { id: 'unemployment', page: 40, label: 'Unemployment rate, ages 15 and over, 2025', unit: '%', eu: 6.0,
    values: [5.7, 6.2, 3.5, 4.9, 4.4, 2.8, 6.4, 7.5, 9.7, 7.7, 3.8, 8.9, 4.4, 4.7, 6.1, 6.9, 6.9, 6.5, 3.1, 3.9, 3.1, 6.0, 6.1, 5.4, 3.9, 10.5, 8.8] },
  { id: 'productivity', page: 40, label: 'Output per worker, EU = 100, 2025', unit: '', eu: 100.0,
    values: [112.2, 129.1, 59.4, 85.6, 95.7, 88.8, 116.6, 77.5, 101.7, 107.1, 103.4, 66.7, 73.8, 211.8, 103.0, 70.1, 82.9, 156.3, 92.4, 112.4, 84.6, 79.5, 87.0, 82.9, 86.0, 96.9, 106.2] },
  { id: 'learning', page: 39, label: 'Adults in learning, ages 25 to 64, 2025', unit: '%', eu: 13.7,
    values: [16.1, 18.0, 6.1, 6.5, 12.0, 11.1, 31.0, 23.8, 28.1, 15.5, 9.3, 5.2, 10.6, 14.6, 10.8, 11.4, 10.4, 17.4, 19.7, 25.9, 8.8, 16.9, 10.2, 11.9, 22.8, 15.8, 38.2] },
  { id: 'spending', page: 39, label: 'Public education spending, % of GDP, 2023', unit: '%', eu: 4.7,
    values: [5.2, 6.2, 4.4, 3.1, 4.8, 4.3, 6.1, null, 6.3, 5.3, 4.8, 3.3, 3.6, null, 4.1, 4.3, 4.3, 3.9, 3.4, 5.2, 4.5, 4.5, 3.0, 4.9, 4.8, 4.3, 6.8] },
  { id: 'upper', page: 39, label: 'Ages 20 to 24 with upper secondary, 2025', unit: '%', eu: 85.7,
    values: [84.7, 87.1, 89.3, 97.6, 88.8, 89.8, 79.4, 83.3, 82.3, 90.4, 77.5, 96.2, 86.8, 95.4, 87.4, 85.9, 94.3, 78.7, 89.1, 85.5, 92.1, 89.9, 82.8, 90.7, 89.1, 80.4, 90.2] },
  { id: 'internet', page: 41, label: 'Regular internet users, 2025', unit: '%', eu: 92.7,
    values: [92.1, 95.6, 86.5, 85.9, 93.6, 93.2, 98.3, 93.6, 96.9, 93.4, 93.6, 88.8, 90.6, 99.7, 89.1, 93.8, 88.6, 96.9, 95.9, 99.4, 88.9, 88.4, 92.4, 91.5, 90.7, 95.4, 97.5] },
];

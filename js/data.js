// Every number the figures use, from CYSTAT, "Cyprus in Figures 2026".
// `page` is the printed page number (PDF page = page + 2). Values not listed here are calculated.
// Every list of values follows the `years` of its own section; the last year is the latest published.

import { euFirms } from './tables.js';

export const PDF = 'https://library.cystat.gov.cy/NEW/CYPRUS_IN_FIGURES-2026-EN-291226.pdf';

export const population = {
  page: 6,
  years: [2020, 2024, 2025],
  total: [914.5, 983.0, 997.4], // thousands, end of year
  men: [447.6, 484.2, 490.2],
  women: [466.9, 498.8, 507.2],
  ages: [
    { name: '0 to 14', share: [15.6, 15.2, 15.0] },
    { name: '15 to 64', share: [67.5, 66.6, 66.2] },
    { name: '65 and over', share: [16.9, 18.3, 18.9] },
  ],
  districts: [
    { name: 'Lefkosia', thousands: [347.6, 369.4, 373.8] },
    { name: 'Ammochostos', thousands: [53.5, 58.9, 60.2] },
    { name: 'Larnaka', thousands: [154.4, 165.5, 167.8] },
    { name: 'Lemesos', thousands: [259.3, 280.3, 284.7] },
    { name: 'Pafos', thousands: [99.7, 108.9, 110.9] },
  ],
};

export const migration = { page: 7, years: [2020, 2024, 2025], net: [8650, 13588, 11966] };
export const vitals = { page: 8, years: [2020, 2024, 2025], births: [9930, 9766, 9257], deaths: [6533, 6753, 6828] };

// The edition gives monthly temperatures for 2025 only.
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
  years: [2020, 2024, 2025],
  total: [19958.6, 32392.8, 34335.9],
  rows: [
    { name: 'Information and communication', short: 'ICT', value: [1730.9, 4000.9, 4637.9], tone: 'copper' },
    { name: 'Wholesale and retail trade', short: 'Trade', value: [2160.5, 3739.0, 3950.7] },
    { name: 'Real estate', short: 'Real estate', value: [2147.8, 3035.0, 3227.7] },
    { name: 'Finance and insurance', short: 'Finance', value: [2047.7, 3182.2, 3103.7] },
    { name: 'Public administration', short: 'Public admin', value: [1865.4, 2468.7, 2597.6] },
    { name: 'Professional services', short: 'Professional', value: [1801.2, 2442.8, 2557.5] },
    { name: 'Hotels and restaurants', short: 'Hotels', value: [444.2, 2073.3, 2321.4], tone: 'malachite' },
  ],
};

export const prices = {
  page: 20, // consumer price index, 2025 = 100
  years: [2020, 2024, 2025],
  items: [
    { name: 'Housing and energy', index: [73.14, 100.66, 100] },
    { name: 'Restaurants and hotels', index: [78.61, 95.50, 100] },
    { name: 'Transport', index: [82.26, 101.39, 100] },
    { name: 'Recreation', index: [82.96, 96.73, 100] },
    { name: 'Food', index: [83.14, 100.41, 100] },
    { name: 'Miscellaneous', index: [87.35, 98.44, 100] },
    { name: 'Education', index: [90.90, 96.48, 100] },
    { name: 'Insurance and finance', index: [91.24, 99.69, 100] },
    { name: 'Furnishings', index: [91.38, 100.69, 100] },
    { name: 'Alcohol and tobacco', index: [94.22, 99.10, 100] },
    { name: 'Health', index: [94.40, 98.48, 100] },
    { name: 'Information and communication', index: [100.49, 99.23, 100] },
    { name: 'Clothing', index: [101.55, 106.94, 100] },
  ],
  all: { name: 'All items', index: [85.33, 99.87, 100] },
};

export const debt = {
  page: 18, // % of GDP
  years: [2020, 2023, 2024, 2025],
  debt: [113.6, 69.6, 60.1, 52.3],
  balance: [-5.6, 1.7, 4.0, 3.6],
};

export const tourism = {
  page: 31, // thousands of tourist arrivals
  years: [2020, 2024, 2025],
  total: [631.6, 4040.2, 4534.1],
  countries: [
    { name: 'United Kingdom', thousands: [228.0, 1373.6, 1440.0] },
    { name: 'Israel', thousands: [27.3, 425.6, 588.8] },
    { name: 'Poland', thousands: [28.8, 337.1, 373.8] },
    { name: 'Nordic countries', thousands: [27.3, 325.6, 331.4] },
    { name: 'Germany', thousands: [60.4, 228.4, 277.9] },
    { name: 'Greece', thousands: [62.8, 183.8, 176.5] },
    { name: 'Romania', thousands: [7.2, 95.3, 119.5] },
    { name: 'Austria', thousands: [11.2, 75.3, 92.6] },
    { name: 'France', thousands: [7.7, 92.8, 85.6] },
    { name: 'Switzerland and Liechtenstein', thousands: [16.1, 73.9, 72.9] },
    { name: 'Russia', thousands: [27.7, 48.7, 63.8] },
  ],
};

export const trade = {
  pages: [22, 23, 23], // goods, €mn, one page per year
  years: [2020, 2024, 2025],
  imports: {
    total: [7642.1, 12607.1, 14025.1],
    partners: [
      { name: 'Greece', value: [1654.1, 2992.1, 2997.9] },
      { name: 'Italy', value: [628.7, 968.5, 1010.1] },
      { name: 'China', value: [449.8, 975.2, 962.0] },
      { name: 'Germany', value: [501.4, 729.8, 805.0] },
      { name: 'Saudi Arabia', value: [9.8, 115.1, 674.2] },
      { name: 'Spain', value: [239.7, 614.6, 610.5] },
    ],
  },
  exports: {
    total: [2746.6, 5187.5, 5580.3],
    partners: [
      { name: 'Libya', value: [162.5, 786.7, 1376.0] },
      { name: 'Lebanon', value: [87.6, 316.4, 368.4] },
      { name: 'Greece', value: [231.7, 339.2, 348.7] },
      { name: 'United Kingdom', value: [178.5, 1130.1, 269.8] },
      { name: 'Israel', value: [91.3, 109.1, 257.3] },
      { name: 'Sweden', value: [41.9, 66.2, 197.0] },
      { name: 'Ship and aircraft stores', value: [165.2, 387.0, 381.9] },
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
  page: 29, // million cubic metres; the edition stops at 2024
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
  { id: 'firms', page: 41, label: 'Businesses with internet access, 2025', unit: '%', eu: 99.0, values: euFirms },
];

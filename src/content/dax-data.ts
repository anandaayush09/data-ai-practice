import type { Measure } from '../runtime/context';

export const COLUMNS = ['region', 'category', 'month', 'amount'];
export const ROWS = [
  ['North', 'Bags', 'Jan', '400'], ['North', 'Home', 'Jan', '250'], ['North', 'Bags', 'Feb', '600'],
  ['South', 'Bags', 'Jan', '300'], ['South', 'Home', 'Feb', '500'], ['South', 'Home', 'Jan', '150'],
  ['West', 'Bags', 'Feb', '200'], ['West', 'Home', 'Feb', '100'],
];
export const SALES: Measure = { name: 'Sales', dax: 'Sales = SUM(Sales[amount])' };
export const NORTH: Measure = { name: 'North sales', dax: 'North sales = CALCULATE([Sales], Sales[region] = "North")', force: { region: 'North' } };
export const ALL_REGIONS: Measure = { name: 'All regions', dax: 'All regions = CALCULATE([Sales], ALL(Sales[region]))', clears: ['region'] };
export const SHARE: Measure = { name: 'Region share', dax: 'Region share =\nDIVIDE([Sales], CALCULATE([Sales], ALL(Sales[region])))', clears: ['region'], share: true };

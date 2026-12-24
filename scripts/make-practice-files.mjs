// Makes the practice CSV files: made-up sales with the usual mess. Same output every run.
import fs from 'node:fs';

let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const pick = (list) => list[Math.floor(rnd() * list.length)];

const products = [['Notebook', 'Stationery', 80], ['Pen set', 'Stationery', 150], ['Backpack', 'Bags', 1200], ['Tote', 'Bags', 400], ['Desk lamp', 'Home', 900], ['Mug', 'Home', 250]];
const regions = ['North', 'South', 'East', 'West'];
const messy = (r) => pick([r, r, r, r, r.toUpperCase(), r.toLowerCase(), `${r} `]);

const rows = [];
for (let i = 1; i <= 300; i++) {
  const [name, , price] = pick(products);
  const month = 1 + Math.floor(rnd() * 6);
  const day = 1 + Math.floor(rnd() * 28);
  const qty = 1 + Math.floor(rnd() * 5);
  const status = pick(['paid', 'paid', 'paid', 'paid', 'paid', 'paid', 'cancelled', 'refunded']);
  const row = [1000 + i, `2026-0${month}-${String(day).padStart(2, '0')}`, messy(pick(regions)), name, qty, rnd() < 0.03 ? '' : qty * price, status];
  rows.push(row);
  if (rnd() < 0.04) rows.push([...row]); // the same order exported twice
}

const csv = (head, body) => `${[head, ...body].map((r) => r.join(',')).join('\n')}\n`;
const dir = new URL('../public/practice-files/', import.meta.url);
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(new URL('sales.csv', dir), csv(['order_id', 'order_date', 'region', 'product', 'qty', 'amount', 'status'], rows));
fs.writeFileSync(new URL('products.csv', dir), csv(['product', 'category', 'unit_price'], products));
const targets = regions.flatMap((r) => [1, 2, 3, 4, 5, 6].map((m) => [r, `2026-0${m}`, 8000 + 500 * Math.floor(rnd() * 9)]));
fs.writeFileSync(new URL('targets.csv', dir), csv(['region', 'month', 'target'], targets));
console.log(rows.length, 'sales rows');

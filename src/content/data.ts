// Made-up practice data shared by SQL lessons.
export const SHOP = `
CREATE TABLE customers(id int PRIMARY KEY, name text, city text, signup date, referrer_id int);
INSERT INTO customers VALUES
 (1,'Asha','Pune','2026-01-05',NULL),(2,'Bilal','Delhi','2026-01-20',1),(3,'Chitra','Pune','2026-02-02',1),
 (4,'Dev','Mumbai','2026-02-15',NULL),(5,'Esha','Delhi','2026-03-01',2);
CREATE TABLE orders(id int PRIMARY KEY, customer_id int, order_date date, status text, amount numeric);
INSERT INTO orders VALUES
 (101,1,'2026-01-06','paid',500),(102,2,'2026-01-25','paid',1200),(103,1,'2026-02-10','paid',300),
 (104,3,'2026-02-12','cancelled',900),(105,3,'2026-02-20','paid',700),(106,2,'2026-03-03','paid',400),
 (107,1,'2026-03-15','paid',1500),(108,4,'2026-03-18','refunded',250);
CREATE TABLE items(order_id int, product text, qty int, price numeric);
INSERT INTO items VALUES
 (101,'pen',5,100),(102,'bag',1,1200),(103,'pen',3,100),(105,'lamp',1,700),(106,'pen',4,100),
 (107,'bag',1,1200),(107,'pen',3,100),(108,'mug',1,250),(104,'bag',1,900);
CREATE TABLE payments(order_id int, paid numeric);
INSERT INTO payments VALUES (101,500),(102,1200),(103,300),(105,500),(105,200),(106,400),(107,1400);
`;

export const EVENTS = `
CREATE TABLE events(user_id int, step text, at timestamp);
INSERT INTO events VALUES
 (1,'visit','2026-03-01 10:00'),(1,'cart','2026-03-01 10:05'),(1,'pay','2026-03-01 10:09'),
 (2,'visit','2026-03-01 11:00'),(2,'cart','2026-03-02 09:00'),
 (3,'visit','2026-03-02 12:00'),(3,'visit','2026-03-02 12:30'),
 (4,'cart','2026-03-03 08:00'),
 (5,'visit','2026-03-03 09:00'),(5,'cart','2026-03-03 09:10'),(5,'pay','2026-03-03 09:30');
`;

export const STAFF = `
CREATE TABLE departments(id int PRIMARY KEY, name text);
INSERT INTO departments VALUES (1,'Data'),(2,'Engineering'),(3,'Sales'),(4,'Legal');
CREATE TABLE employees(id int PRIMARY KEY, name text, dept_id int, manager_id int, salary int, hired date);
INSERT INTO employees VALUES
 (1,'Meera',2,NULL,320,'2021-04-01'),(2,'Ravi',1,1,240,'2022-01-10'),(3,'Sana',1,2,180,'2023-06-01'),
 (4,'Tarun',1,2,180,'2024-02-15'),(5,'Uma',2,1,210,'2022-08-20'),(6,'Vik',2,5,150,'2025-01-05'),
 (7,'Wasim',3,1,160,'2023-03-12'),(8,'Yami',3,7,120,'2025-07-01'),(9,'Zara',NULL,1,130,'2026-01-15');
`;

export const LOGINS = `
CREATE TABLE logins(user_id int, day date);
INSERT INTO logins VALUES
 (1,'2026-03-01'),(1,'2026-03-02'),(1,'2026-03-02'),(1,'2026-03-03'),(1,'2026-03-05'),(1,'2026-03-06'),
 (2,'2026-03-02'),(2,'2026-03-09'),
 (3,'2026-03-01'),(3,'2026-03-02'),(3,'2026-03-03'),(3,'2026-03-04'),
 (4,'2026-03-05');
`;

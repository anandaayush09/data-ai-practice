import { d, r } from '../../schema';
export default d({
  teach: "Most of the work in a report is getting data into a shape that measures can use. Power BI does this in Power Query before anything is loaded.\n\n### The shape a model wants\nOne row per thing that happened, one column per attribute, and one column per number. A sheet with a column for each month is built for reading, not for analysis: every new month changes the columns and breaks what depends on them.\n\n### Unpivot\nSelect the columns that identify a row, such as product, and choose **Unpivot other columns**. The month headings become values in one column and the figures in another. Choosing \"other columns\" means a new month is picked up automatically.\n\n### Clean while importing\nSet data types on purpose, trim and fix case on text, remove blank and subtotal rows, and remove duplicates after cleaning. A subtotal row left in the data is counted twice by every measure.\n\n### Load only what you need\nRemove unused columns early. They cost memory and confuse the field list. Turn off loading for helper queries.\n\n### Query folding\nWhen the source is a database, many steps are turned into its own query and run there. A step that cannot be translated makes everything after it run on your machine, so filter early.\n\n### Check\nCompare the total of the value column with the source after unpivoting. It must be unchanged.\n\n### Common mistakes\n- Loading a report-style sheet with merged headings.\n- Keeping total rows and total columns.\n- Letting types be guessed and finding dates read in the wrong order.\n- Hard-coding a file path that only exists on your laptop.",
  example: { kind: "sql", setup: r`CREATE TABLE wide (product text, jan int, feb int);
INSERT INTO wide VALUES ('pen',10,20),('bag',30,NULL);`,
      code: r`SELECT product, 1 AS month, jan AS amount FROM wide
UNION ALL
SELECT product, 2, feb FROM wide WHERE feb IS NOT NULL
ORDER BY product, month`,
      dax: r`-- Power Query (M)
Table.UnpivotOtherColumns(Source, {"product"}, "month", "amount")`,
      output: "product | month | amount\nbag | 1 | 30\npen | 1 | 10\npen | 2 | 20",
      steps: ["The wide table has one column per month.", "Each SELECT turns one of those columns into rows.", "Power Query does this with Unpivot other columns, and leaves out empty cells.", "The total is 60 before and after."] },
  practice: [
    { kind: "choice", prompt: "A source adds a new month column every month. Which command keeps the query working without edits?",
      options: ["Unpivot other columns, with the identifying columns selected", "Unpivot the selected columns, choosing each month by name", "Pivot the month columns into one column of values", "Delete the oldest month each time a new one arrives"],
      answer: [0], why: "Naming the columns that stay means any new one is treated as a month." },
    { kind: "sql", prompt: "Turn `marks(student, maths, science)` into `student, subject, score`, leaving out missing scores, ordered by student then subject.", setup: r`CREATE TABLE marks (student text, maths int, science int);
INSERT INTO marks VALUES ('Asha',80,70),('Ben',NULL,90);`, ordered: true,
      starter: r`SELECT * FROM marks`,
      solution: r`SELECT student, 'maths' AS subject, maths AS score FROM marks WHERE maths IS NOT NULL
UNION ALL
SELECT student, 'science', science FROM marks WHERE science IS NOT NULL
ORDER BY student, subject` },
    { kind: "sql", prompt: "This total is double the real one because the sheet’s subtotal rows were loaded. Return the true total of `amount`.", setup: r`CREATE TABLE raw (region text, city text, amount int);
INSERT INTO raw VALUES ('West','Pune',100),('West','Mumbai',200),('West','Total',300),('South','Kochi',50),('South','Total',50);`, bug: true,
      starter: r`SELECT sum(amount) AS total FROM raw`,
      solution: r`SELECT sum(amount) AS total FROM raw WHERE city <> 'Total'` },
  ],
  held: { kind: "sql", prompt: "Clean `raw(city, amount)`: trim and title-case the city, drop exact duplicate rows after cleaning, and return `city, total` ordered by city.", setup: r`CREATE TABLE raw (order_id int, city text, amount int);
INSERT INTO raw VALUES (1,' pune',100),(1,'Pune ',100),(2,'PUNE',50),(3,'goa',70);`, ordered: true,
      starter: r`SELECT city, sum(amount) AS total FROM raw GROUP BY city ORDER BY city`,
      solution: r`SELECT city, sum(amount) AS total
FROM (SELECT DISTINCT order_id, initcap(trim(city)) AS city, amount FROM raw) AS clean
GROUP BY city ORDER BY city` },
  interview: [
    { q: "A source sends one column per month. Why reshape it, and how?",
      weak: "Because Power BI prefers it.",
      strong: "With one column per month, each new month needs new measures and no time filtering works. I unpivot the month columns into month and value, using unpivot other columns, set the date type, and check the total is unchanged.",
      points: ["one column per attribute", "unpivot other columns", "check totals"],
      followups: [["The headings are text such as Jan-26.", "Convert them to a real date in a step after unpivoting, stating the locale."], ["There are two measures per month.", "Unpivot, split the heading into month and measure name, then pivot the measure name."], ["Why not fix the sheet instead?", "Ask the source for a tidy export, but keep the query robust in case it does not change."]] },
    { q: "What is query folding?",
      weak: "Collapsing the query pane.",
      strong: "Steps being translated into a query the source runs. It keeps refresh fast, and a step that cannot fold forces the rest to run locally.",
      points: ["runs at source", "order matters"] },
  ],
  checked: {"source": "Microsoft Learn: Power Query, unpivot columns", "url": "https://learn.microsoft.com/en-us/power-query/unpivot-column", "date": "24 December 2026"},
});

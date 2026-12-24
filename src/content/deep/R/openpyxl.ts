import { d, r } from '../../schema';
export default d({
  teach: "openpyxl reads and writes `.xlsx` files from Python. It suits a report that people want as a workbook, every week, without anyone rebuilding it by hand.\n\n### The objects\nA **Workbook** holds **worksheets**, which hold **cells**. `ws.append([...])` adds a row. `ws['B2']` reads or writes one cell. `ws.freeze_panes = 'A2'` keeps the header visible. Fonts, fills, column widths and number formats are set on cells and columns.\n\n### Values or formulas\nWrite a string starting with `=` and Excel stores a **formula**. openpyxl never calculates it; Excel does when the file is opened. Reading such a cell gives the formula text. Loading with `data_only=True` gives the value Excel last saved, which is empty for a file Excel has never opened. So calculate in pandas when your script needs the number, and write formulas only where readers should see the logic.\n\n### A dependable report\n1. Pull the data.\n2. **Check it** against control totals and expected row counts.\n3. Write to a new file from a clean template.\n4. Name the file with the period it covers.\n5. Log what was written and stop loudly if a check fails.\n\nA wrong report sent on time does more harm than a late one.\n\n### Cautions\nLoading an existing workbook and saving it can lose things openpyxl does not support, so keep the original. Text that starts with `=` from user input becomes a formula when written: treat it as untrusted.\n\n### Alternatives\n`DataFrame.to_excel` for a plain dump. A dashboard when people only need to look.\n\n### Common mistakes\nHard-coded row numbers in formulas, overwriting last week's file, and no check on the input.",
  example: { kind: "python", packages: ["openpyxl"],
      code: r`from openpyxl import Workbook
wb = Workbook()
ws = wb.active
ws.title = 'Summary'
ws.append(['Region', 'Total'])
for row in [('North', 800), ('South', 450)]:
    ws.append(row)
ws.append(['All', f'=SUM(B2:B{ws.max_row})'])
ws.freeze_panes = 'A2'
for r in ws.iter_rows(values_only=True):
    print(r)`,
      output: "('Region', 'Total')\n('North', 800)\n('South', 450)\n('All', '=SUM(B2:B3)')",
      steps: ["A new workbook gets a sheet renamed `Summary`.", "Each `append` writes one row under the last.", "The total formula uses `max_row`, so it still covers the data when there are more regions.", "Reading the cell back shows the formula text: nothing has calculated it."] },
  practice: [
    { kind: "choice", prompt: "You write `=A1+A2` with openpyxl, save, and reopen with `data_only=True` without opening Excel. The cell value is:",
      options: ["None", "The sum", "The formula text", "An error"],
      answer: [0], why: "No program has calculated and saved a value yet." },
    { kind: "python", prompt: "Write `header_report(rows)`: return a workbook whose first sheet has `Name, Score` in bold and one row per item, with the header frozen.", packages: ["openpyxl"],
      starter: r`from openpyxl import Workbook
from openpyxl.styles import Font
def header_report(rows):
    return Workbook()`,
      solution: r`from openpyxl import Workbook
from openpyxl.styles import Font
def header_report(rows):
    wb = Workbook()
    ws = wb.active
    ws.append(['Name', 'Score'])
    for cell in ws[1]:
        cell.font = Font(bold=True)
    for row in rows:
        ws.append(list(row))
    ws.freeze_panes = 'A2'
    return wb`,
      tests: r`ws = header_report([('a', 1), ('b', 2)]).active
assert [list(r) for r in ws.values] == [['Name', 'Score'], ['a', 1], ['b', 2]]
assert ws['A1'].font.bold and ws['B1'].font.bold and not ws['A2'].font.bold
assert ws.freeze_panes == 'A2'` },
    { kind: "python", prompt: "`safe_rows(ws, rows)` writes customer names into a sheet. A name starting with `=` would run as a formula. Store such text with a leading apostrophe.", packages: ["openpyxl"], bug: true,
      starter: r`def safe_rows(ws, rows):
    for name, amount in rows:
        ws.append([name, amount])`,
      solution: r`def safe_rows(ws, rows):
    for name, amount in rows:
        if name.startswith(('=', '+', '-', '@')):
            name = "'" + name
        ws.append([name, amount])`,
      tests: r`from openpyxl import Workbook
ws = Workbook().active
safe_rows(ws, [('=1+1', 5), ('Asha', 7)])
assert ws['A1'].data_type == 's' and ws['A1'].value == "'=1+1"
assert ws['A2'].value == 'Asha'` },
  ],
  held: { kind: "python", prompt: "Write `checked_total(rows, expected)`: raise `ValueError` if the amounts in `rows` do not add up to `expected`, otherwise return the total.",
      starter: r`def checked_total(rows, expected):
    return sum(a for _, a in rows)`,
      solution: r`def checked_total(rows, expected):
    total = sum(a for _, a in rows)
    if total != expected:
        raise ValueError(f'total {total} does not match {expected}')
    return total`,
      tests: r`assert checked_total([('a', 2), ('b', 3)], 5) == 5
try:
    checked_total([('a', 2)], 5)
    raise AssertionError('no error')
except ValueError:
    pass` },
  interview: [
    { q: "How would you automate a weekly Excel report someone builds by hand?",
      weak: "Record a macro.",
      strong: "First learn what decisions it serves and which steps involve judgment. Then script pull, checks and writing from a template, run it beside the manual version for a few weeks to reconcile, and schedule it with alerts on failure.",
      points: ["understand first", "reconcile in parallel", "alert on failure"],
      followups: [["The numbers differ from the manual one. Now what?", "Trace the difference row by row; often it is an undocumented manual fix that must become a written rule."], ["What if the source layout changes?", "Check column names on load and stop with a clear message."], ["Who owns it when you leave?", "A short README, the code in a repository and a named owner."]] },
    { q: "When would you choose a dashboard over an emailed workbook?",
      weak: "Dashboards always look better.",
      strong: "When many people look often and need current numbers or filters. A workbook suits a fixed snapshot, offline use or people who continue the calculation themselves.",
      points: ["audience and frequency", "snapshot versus live"] },
  ],
  checked: {"source": "openpyxl documentation: Tutorial and Simple formulae", "url": "https://openpyxl.readthedocs.io/en/stable/tutorial.html", "date": "24 December 2026"},
});

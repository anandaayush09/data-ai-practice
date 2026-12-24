import { c, r } from '../schema';
export default c({
  title: "Excel reports with openpyxl",
  depth: { da: "working", ds: "awareness", ai: "awareness" },
  understand: {
    what: "openpyxl reads and writes .xlsx files from Python: cells, styles, formulas and several sheets.",
    why: "Many people want the report as a workbook, every week, without you rebuilding it.",
    how: "Compute in pandas, write values to a sheet, add formulas where readers should see the logic, set widths and a header style, and save.",
    when: "A recurring workbook deliverable.",
    alternatives: "pandas `to_excel` for a plain dump; a dashboard if people only need to look.",
    misleads: "openpyxl stores formulas but does not calculate them, so reading the value back from a file Excel never opened gives the formula text or nothing.",
    code: r`wb = Workbook(); ws = wb.active
ws.append(["Region", "Total"]); ws.append(["North", 800])
ws["B3"] = "=SUM(B2:B2)"; wb.save("report.xlsx")`,
  },
  practice: [
    { kind: "python", packages: ["openpyxl"], prompt: "Write `build(totals)` that returns a workbook whose sheet `Summary` has the header `Region, Total`, one row per item of the dict, and a final row `All` with a SUM formula over the totals.",
      starter: r`from openpyxl import Workbook
def build(totals):
    wb = Workbook()
    return wb`,
      solution: r`from openpyxl import Workbook
def build(totals):
    wb = Workbook()
    ws = wb.active
    ws.title = "Summary"
    ws.append(["Region", "Total"])
    for k, v in totals.items():
        ws.append([k, v])
    ws.append(["All", f"=SUM(B2:B{len(totals) + 1})"])
    return wb`,
      tests: r`ws = build({"N": 5, "S": 7})["Summary"]
assert [list(r) for r in ws.values] == [["Region", "Total"], ["N", 5], ["S", 7], ["All", "=SUM(B2:B3)"]]` },
  ],
  interview: [{ q: "How would you automate a weekly Excel report?", weak: "Copy last week's file and paste new data.",
    strong: "A script that pulls the data, runs checks against control totals, writes the workbook from a template and logs what it did, scheduled to run. It should fail loudly rather than send a wrong file.",
    points: ["scripted pull and write", "control totals", "fail loudly"] }],
  apply: [["HR", "Weekly headcount workbook."], ["Logistics", "Daily dispatch report."], ["Education", "Term results by class."]],
  cards: [["Does openpyxl calculate formulas?", "No, Excel does when the file is opened."], ["What should an automated report do when checks fail?", "Stop and say why."]],
  more: "openpyxl documentation: Tutorial.",
});

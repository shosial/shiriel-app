# Builds the business dashboard workbook, twice: with sample data (to look at) and empty (to work with).
# The app offers both files for download (mobile/src/screens/business-file.tsx), from mobile/public/files.
# python3 scripts/business-dashboard.py mobile/public/files   (needs openpyxl)
# Then recalculate both files (LibreOffice), so that a preview on a phone shows numbers and not empty cells.
# January: update the numbers in the "מספרי המס" sheet below.
import sys, datetime as dt
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.formatting.rule import FormulaRule
from openpyxl.chart import BarChart, Reference
from openpyxl.chart.shapes import GraphicalProperties
from openpyxl.chart.text import RichText
from openpyxl.drawing.text import Paragraph, ParagraphProperties, CharacterProperties, Font as DFont
from openpyxl.drawing.line import LineProperties

INK, CREAM, WHITE, GOLD, SOFT, MUTED, LINE, CALC = "1C1A18", "F6F1E9", "FFFFFF", "8A6420", "D9B66F", "6B635A", "E3DACD", "EFE8DC"
ROWS = 300            # rows ready in each log
LAST = 5 + ROWS       # last row of a log
CLIENTS = 15
MONTHS = "ינואר פברואר מרץ אפריל מאי יוני יולי אוגוסט ספטמבר אוקטובר נובמבר דצמבר".split()
CATS = ["תוכנות ומנויים", "פרילנסרים", "פרסום", "ציוד", "נסיעות", "טלפון ואינטרנט", "רואה חשבון", "לימודים", "אחר"]
NIS = '#,##0" ₪";-#,##0" ₪";0" ₪"'
HOME_OUT = ["שכר דירה", "אוכל וסופר", "חשבונות", "תחבורה", "בריאות", "בילויים", "לימודים", "אחר"]
HOME_IN = ["משכורת מעבודה", "עזרה מהמשפחה", "קצבה או מלגה", "הכנסה אחרת"]
CAMPS = 20
PACKS = 6
GRID = 80             # monthly income levels, 500 apart, for "how much the business has to bring in"
NIS0 = '#,##0" ₪";-#,##0" ₪";"–"'   # a dash instead of a zero
DATE = "dd/mm/yyyy"

def fill(c): return PatternFill("solid", fgColor=c)
def font(size=11, bold=False, color=INK): return Font(name="Arial", size=size, bold=bold, color=color)
def al(h="right", v="center", wrap=False, pad=0): return Alignment(horizontal=h, vertical=v, wrap_text=wrap, readingOrder=2, indent=pad)
under = Border(bottom=Side(style="thin", color=LINE))

def sheet(wb, title, widths, rows=60, cols=16):
    ws = wb.create_sheet(title)
    ws.sheet_view.rightToLeft = True
    ws.sheet_view.showGridLines = False
    for r in range(1, rows + 1):
        for c in range(1, cols + 1):
            ws.cell(r, c).fill = fill(CREAM)
    for k, w in widths.items(): ws.column_dimensions[k].width = w
    return ws

def put(ws, ref, value, f=None, a=None, bg=None, nf=None):
    c = ws[ref]; c.value = value; c.font = f or font(); c.alignment = a or al()
    if bg: c.fill = fill(bg)
    if nf: c.number_format = nf
    return c

def box(ws, rng, bg):
    for row in ws[rng]:
        for c in row: c.fill = fill(bg)

def head(ws, title, line):
    put(ws, "B2", title, font(20, True)); ws.row_dimensions[2].height = 32
    put(ws, "B3", line, font(11, color=MUTED)); ws.row_dimensions[3].height = 20

def log(ws, headers, inputs, formats, rows=ROWS):
    # inputs are white, what the file works out by itself is on a darker cream
    ws.row_dimensions[5].height = 26
    for i, h in enumerate(headers):
        put(ws, f"{chr(66+i)}5", h, font(11, True, CREAM), al(wrap=True), INK)
    for r in range(6, 6 + rows):
        for i in range(len(headers)):
            c = ws.cell(r, 2 + i); c.fill = fill(WHITE if i in inputs else CALC)
            c.border = under; c.font = font(); c.alignment = al()
            if formats.get(i): c.number_format = formats[i]
    ws.freeze_panes = "A6"

def choice(ws, rng, source, msg="לבחור מהרשימה"):
    dv = DataValidation(type="list", formula1=source, allow_blank=True, showErrorMessage=True)
    dv.error = msg; dv.errorTitle = "רגע"
    ws.add_data_validation(dv); dv.add(rng)

def positive(ws, rng):
    dv = DataValidation(type="decimal", operator="greaterThanOrEqual", formula1="0", allow_blank=True, showErrorMessage=True)
    dv.error = "כאן כותבים מספר בלבד, בלי ₪"; dv.errorTitle = "רגע"
    ws.add_data_validation(dv); dv.add(rng)

def dates(ws, rng):
    dv = DataValidation(type="date", operator="greaterThan", formula1="36526", allow_blank=True, showErrorMessage=True)
    dv.error = "כאן כותבים תאריך, למשל 05/12/2026"; dv.errorTitle = "רגע"
    ws.add_data_validation(dv); dv.add(rng)

def build(path, sample):
    wb = Workbook(); wb.remove(wb.active)
    start = sheet(wb, "התחלה", {"A": 3, "B": 5, "C": 88}, 40, 8)
    dash = sheet(wb, "לוח בקרה", {"A": 2.5, **{c: 10.5 for c in "BCDEFGHIJKLM"}, "N": 2.5}, 70, 20)
    my = sheet(wb, "כמה באמת שלי", dict(A=3, B=26, C=16, D=16, E=16, F=14, G=76, H=3), 34, 8)
    chk = sheet(wb, "רווח ותמחור", dict(A=3, B=42, C=17, D=15, E=16, F=16, G=17, H=17, I=42, J=3), 32, 10)
    camp = sheet(wb, "קמפיינים", dict(A=3, B=28, C=25, D=13, E=13, F=9, G=10, H=15, I=15, J=11, K=12, L=14, M=13, N=52, O=3), 36, 15)
    inc = sheet(wb, "הכנסות", dict(A=3, B=14, C=26, D=30, E=16, F=12, G=14, H=15, I=8, J=10), LAST + 5, 12)
    exp = sheet(wb, "הוצאות", dict(A=3, B=14, C=20, D=34, E=15, F=26, G=18), LAST + 5, 12)
    home = sheet(wb, "הבית", dict(A=3, B=14, C=14, D=22, E=34, F=15), LAST + 5, 12)
    hrs = sheet(wb, "שעות", dict(A=3, B=14, C=26, D=12, E=40), LAST + 5, 12)
    cl = sheet(wb, "לקוחות", dict(A=3, B=26, C=15, D=14, E=15, F=15, G=12, H=15, I=34), 30, 12)
    mo = sheet(wb, "חודשים", dict(A=3, B=12, C=13, D=13, E=13, F=13, G=15, H=14, I=15, J=11, K=14, L=14, M=14, N=14, O=15), 24, 17)
    st = sheet(wb, "הגדרות", dict(A=3, B=44, C=20, D=74, E=3, F=24, G=24, H=3), 34, 8)
    tx = sheet(wb, "מספרי המס", dict(A=3, B=48, C=18, D=12, E=12, F=70, G=3), 39, 7)
    calc = wb.create_sheet("חישובים"); calc.sheet_state = "hidden"
    for ws, color in ((start, GOLD), (dash, INK), (my, INK), (chk, INK), (camp, INK), (inc, SOFT), (exp, SOFT), (home, SOFT), (hrs, SOFT), (cl, SOFT), (mo, "BDB3A5"), (st, GOLD), (tx, "BDB3A5")):
        ws.sheet_properties.tabColor = color

    # ---- settings
    head(st, "הגדרות", "ממלאים פעם אחת, ומעדכנים כשמשהו משתנה. ממלאים רק את המשבצות הלבנות.")
    S = [
        ("השנה", 2026 if sample else 2027, "0", "קובץ אחד לכל שנה. בינואר פותחים עותק חדש, ומעדכנים את הגיליון ״מספרי המס״."),
        ("סוג העסק", "עוסק פטור", None, "בוחרים מהרשימה, והקובץ מתאים את עצמו: עוסק פטור עוקב אחרי התקרה, עוסק מורשה מקבל חישוב מע״מ. חברה בע״מ עובדת אחרת לגמרי, והקובץ לא מתאים לה."),
        ("מאיזה חודש העסק פתוח השנה", 10 if sample else 1, "0", "מספר מ-1 עד 12. העסק נפתח בשנה קודמת? כותבים 1."),
        ("משכורת ברוטו בחודש, מעבודה אחרת", 4000 if sample else None, NIS, "יש גם עבודה כשכיר? כותבים את הסכום לפני הורדות. היא משנה את המס ואת הביטוח הלאומי על העסק. אין? משאירים ריק."),
        ("נקודות זיכוי במס", 2.25, "0.00", "2.25 הן הנקודות הבסיסיות של תושבי ישראל. לנשים יש חצי נקודה נוספת. חיילים משוחררים, הורים ואחרים יכולים לקבל עוד, אז שואלים את רואה החשבון."),
        ("אחוז למס ולביטוח לאומי, מרואה החשבון", None, "0%", "לא חובה. יש לך אחוז מרואה החשבון? כותבים אותו כאן, והוא קובע. ריק? הקובץ מעריך לבד."),
        ("אחוז מהרווח לפנסיה", None, "0.0%", "ריק? הקובץ מחשב את המינימום שהחוק מבקש. אפשר לכתוב אחוז גבוה יותר."),
        ("אחוז מהרווח לקרן השתלמות", 0.045 if sample else None, "0.0%", "זו בחירה, לא חובה. עד 4.5% מהרווח יש גם הטבה במס, עד תקרה."),
        ("המשכורת שלך מהעסק, בחודש", 2000 if sample else None, NIS, "סכום קבוע שעובר מהעסק אליך, לפי חודש חלש ולא לפי חודש טוב."),
        ("כמה חשוב לך שיישאר לשעת עבודה", 100 if sample else None, NIS, "אחרי הוצאות ולפני מסים. לפי זה הקובץ מסמן לקוחות ומחירים שכדאי לבדוק."),
        ("כמה כסף יש היום בכרית", 6000 if sample else None, NIS, "כסף ששמור בצד לחודשים חלשים."),
        ("הכנסה צפויה לשנה (לא חובה)", None, NIS, "ריק? הקובץ מעריך לפי הקצב שלך. אפשר לכתוב כאן מספר ולראות ״מה היה קורה אם״."),
        ("הוצאות עסק צפויות לשנה (לא חובה)", None, NIS, "כמו השורה הקודמת. ריק? לפי הקצב שלך."),
    ]
    for i, (name, val, nf, note) in enumerate(S):
        r = 5 + i; st.row_dimensions[r].height = 36
        put(st, f"B{r}", name, font(12, True)); put(st, f"C{r}", val, font(12), al("center"), WHITE, nf)
        st[f"C{r}"].border = under; put(st, f"D{r}", note, font(10, color=MUTED), al(wrap=True))
    YEAR, KIND, OPENED, JOB, POINTS, TAXPCT, PENPCT, HISH, PAY, HOUR, CUSH, INCY, EXPY = [f"'הגדרות'!$C${5+i}" for i in range(13)]
    choice(st, "C6", '"עוסק פטור,עוסק מורשה,עוד אין תיק"'); positive(st, "C8:C17")
    dv = DataValidation(type="whole", operator="between", formula1="1", formula2="12", showErrorMessage=True); dv.error = "מספר מ-1 עד 12"; dv.errorTitle = "רגע"
    st.add_data_validation(dv); dv.add("C7")
    FREE, REG = f'{KIND}<>"עוסק מורשה"', f'{KIND}="עוסק מורשה"'
    put(st, "B20", "סוגי הוצאות של העסק", font(12, True)); put(st, "F20", "הוצאות הבית", font(12, True)); put(st, "G20", "הכנסות אחרות", font(12, True))
    put(st, "D20", "אפשר לשנות את השמות. הם מופיעים ברשימות. רק את ״פרסום״ כדאי להשאיר.", font(10, color=MUTED))
    for col, names in (("B", CATS), ("F", HOME_OUT), ("G", HOME_IN)):
        for i, c in enumerate(names): put(st, f"{col}{21+i}", c, bg=WHITE).border = under
    put(st, "B32", "הקובץ הוא כלי לסדר ולהבנה. הוא לא מחליף הנהלת חשבונות, דיווח לרשויות או ייעוץ של רואה חשבון.", font(10, color=MUTED))

    # ---- the numbers of the year, in one place, each with where it is from
    head(tx, "מספרי המס של 2026", "כל המספרים שהחישוב נשען עליהם. נבדקו ב-24.12.2026. בינואר מעדכנים כאן בלבד, והכול מתעדכן.")
    for i, h in enumerate(["מה", "הכנסה בשנה, מעל", "אחוז", "תוספת", "מאיפה"]): put(tx, f"{'BCDEF'[i]}5", h, font(11, True, CREAM), al(wrap=True), INK)
    BR = [(0, .10), (84120, .14), (120720, .20), (228000, .31), (301200, .35), (560280, .47)]
    src = "רשות המסים, לוח עזר 2026: gov.il/he/pages/income-tax-monthly-deductions-booklet"
    for i, (frm, rate) in enumerate(BR):
        r = 6 + i
        put(tx, f"B{r}", f"מס הכנסה, מדרגה {i+1}"); put(tx, f"C{r}", frm, a=al("center"), bg=WHITE, nf='#,##0" ₪"'); put(tx, f"D{r}", rate, a=al("center"), bg=WHITE, nf="0%")
        put(tx, f"E{r}", f"=D{r}" if i == 0 else f"=D{r}-D{r-1}", a=al("center"), bg=CALC, nf="0%"); put(tx, f"F{r}", src if i == 0 else None, font(9, color=MUTED))
    btl = "ביטוח לאומי, שיעורים לעובד עצמאי 2026 (btl.gov.il)"
    sec = "מחכה לאימות. נלקח מאתרים פיננסיים. לבדוק עם רואה חשבון"
    pen = "מחכה לאימות. נלקח מאתרים פיננסיים. בודקים כאן: gov.il/he/pages/independent-must-pension"
    T = [("שווי נקודת זיכוי, לשנה", 2904, NIS, src), ("ביטוח לאומי, על החלק הנמוך", .0447, "0.00%", btl), ("ביטוח בריאות, על החלק הנמוך", .0323, "0.00%", btl),
         ("ביטוח לאומי, על החלק הגבוה", .1283, "0.00%", btl), ("ביטוח בריאות, על החלק הגבוה", .0517, "0.00%", btl),
         ("עד כאן החלק הנמוך, בחודש", 7703, NIS, btl), ("תקרה לתשלום, בחודש", 51910, NIS, btl), ("משלמים לפחות לפי הכנסה של, בחודש", 3442, NIS, btl),
         ("כמה מהביטוח הלאומי מוריד את המס", .52, "0%", "ביטוח לאומי ו-ynet. בלי ביטוח בריאות"),
         ("פנסיה חובה, על החלק הראשון", .0445, "0.00%", pen), ("פנסיה חובה, על החלק השני", .1255, "0.00%", pen),
         ("החלק הראשון, עד רווח שנתי של", 82614, NIS, pen), ("החלק השני, עד רווח שנתי של", 165228, NIS, pen),
         ("קרן השתלמות: אחוז שמוריד את המס", .045, "0.0%", sec), ("קרן השתלמות: עד סכום שנתי של", 13203, NIS, sec), ("קרן השתלמות: הפקדה שנתית שהרווחים עליה פטורים", 20566, NIS, sec),
         ("אחוז המע״מ", .18, "0%", "רשות המסים: gov.il/he/pages/vat-rate-amount-new"), ("תקרת עוסק פטור לשנה", 122833, NIS, "רשות המסים: gov.il/he/pages/vat-rate-amount-new")]
    for i, (name, v, nf, where) in enumerate(T):
        r = 14 + i; put(tx, f"B{r}", name); put(tx, f"C{r}", v, a=al("center"), bg=WHITE, nf=nf); put(tx, f"F{r}", where, font(9, color=MUTED))
    POINT, NL, HL, NH, HH, LOW, TOP, MINI, DED, P1, P2, PT1, PT2, HP, HCAP, HFREE, VAT, CAP = [f"'מספרי המס'!$C${14+i}" for i in range(len(T))]
    for i, line in enumerate(["איך מחושב המס כאן? זו הערכה פשוטה, ובכוונה קצת זהירה:",
        "מס הכנסה: לפי המדרגות, פחות נקודות הזיכוי, ועם המשכורת מהעבודה האחרת אם יש. בלי הטבות מיוחדות.",
        "הפקדות לפנסיה ולקרן השתלמות מורידות את המס. הקובץ לא מחסיר את ההטבה הזו, כך שבפועל אפשר לשלם פחות ממה שכתוב.",
        "מי שלא עומדים בהגדרה של ״עובד עצמאי״ בביטוח לאומי (מעט שעות והכנסה נמוכה) משלמים לפי כללים אחרים. בודקים מול ביטוח לאומי.",
        "פנסיה חובה היא לגיל 21 עד 60. יש משכורת עם פנסיה? ייתכן שצריך להפקיד פחות. שואלים את רואה החשבון."]):
        put(tx, f"B{33+i}", line, font(11 if i == 0 else 10, i == 0, INK if i == 0 else MUTED))

    # ---- logs
    head(inc, "הכנסות", "שורה לכל תשלום. ״שולם״ = הכסף כבר בחשבון. עד אז כותבים את התאריך שבו הוא אמור להגיע.")
    log(inc, ["תאריך", "לקוח", "על מה", "סכום בלי מע״מ", "שולם?", "מע״מ", "סך הכול", "מס׳", "מצב"], {0, 1, 2, 3, 4}, {0: DATE, 3: NIS, 5: NIS, 6: NIS})
    inc["G5"] = f'=IF({REG},"מע״מ","מע״מ (לא אצלך)")'
    for r in range(6, LAST + 1):
        inc[f"G{r}"] = f'=IF(E{r}="","",IF({KIND}="עוסק מורשה",E{r}*{VAT},0))'
        inc[f"H{r}"] = f'=IF(E{r}="","",E{r}+G{r})'
        # numbers the unpaid rows, so the dashboard can list them
        inc[f"I{r}"] = f'=IF(AND(E{r}<>"",F{r}="עוד לא"),COUNTIFS(E$6:E{r},"<>",F$6:F{r},"עוד לא"),"")'
        # the first unpaid row whose date has passed, for the next step
        inc[f"J{r}"] = f'=IF(I{r}="","",IF(B{r}<=TODAY(),"באיחור",""))'
        inc[f"I{r}"].font = font(9, color=MUTED); inc[f"J{r}"].font = font(9, color=MUTED)
    choice(inc, f"C6:C{LAST}", f"'לקוחות'!$B$6:$B${5+CLIENTS}", "קודם מוסיפים את הלקוח בגיליון ״לקוחות״")
    choice(inc, f"F6:F{LAST}", '"שולם,עוד לא"'); positive(inc, f"E6:E{LAST}"); dates(inc, f"B6:B{LAST}")
    inc.conditional_formatting.add(f"F6:F{LAST}", FormulaRule(formula=['$F6="עוד לא"'], font=Font(bold=True, color=GOLD)))

    head(exp, "הוצאות", "כל מה שיצא מהעסק. ההוצאה היא בשביל לקוח אחד? בוחרים אותו, וככה רואים כמה הוא באמת משאיר.")
    log(exp, ["תאריך", "סוג", "על מה", "סכום", "בשביל לקוח (לא חובה)", "מע״מ"], {0, 1, 2, 3, 4, 5}, {0: DATE, 3: NIS, 5: NIS})
    # what the sheet asks for changes with the kind of business
    exp["E5"] = f'=IF({REG},"סכום בלי מע״מ","סכום ששולם")'; exp["G5"] = f'=IF({REG},"מע״מ ששולם","לא צריך למלא")'
    exp.conditional_formatting.add(f"G6:G{LAST}", FormulaRule(formula=[FREE], fill=fill(CALC)))
    positive(exp, f"G6:G{LAST}")
    choice(exp, f"C6:C{LAST}", "'הגדרות'!$B$21:$B$29"); choice(exp, f"F6:F{LAST}", f"'לקוחות'!$B$6:$B${5+CLIENTS}")
    positive(exp, f"E6:E{LAST}"); dates(exp, f"B6:B{LAST}")

    head(home, "הבית", "הכסף האישי: מה יוצא בבית, ומה נכנס ממקום אחר. לא מערבבים עם העסק, אבל רואים את התמונה כולה.")
    log(home, ["תאריך", "נכנס או יצא", "סוג", "על מה", "סכום"], {0, 1, 2, 3, 4}, {0: DATE, 4: NIS})
    put(home, "B4", "משכורת מעבודה אחרת כותבים כאן נטו, כמו שהיא נכנסת לבנק. כסף שעבר אליך מהעסק לא כותבים, הוא כבר נספר.", font(10, color=MUTED))
    choice(home, f"C6:C{LAST}", '"יצא,נכנס"')
    choice(home, f"D6:D{LAST}", "IF($C6=\"נכנס\",'הגדרות'!$G$21:$G$24,'הגדרות'!$F$21:$F$28)", "קודם בוחרים ״נכנס״ או ״יצא״, ואז סוג מהרשימה")
    positive(home, f"F6:F{LAST}"); dates(home, f"B6:B{LAST}")

    head(hrs, "שעות", "כמה זמן באמת הלך: גם הודעות, נסיעות ותיקונים. אפשר לרשום פעם ביום או פעם בשבוע.")
    log(hrs, ["תאריך", "לקוח", "שעות", "על מה"], {0, 1, 2, 3}, {0: DATE, 2: "0.0"})
    choice(hrs, f"C6:C{LAST}", f"'לקוחות'!$B$6:$B${5+CLIENTS}"); positive(hrs, f"D6:D{LAST}"); dates(hrs, f"B6:B{LAST}")
    put(hrs, "D3", None); put(hrs, "B4", "עבודה על העסק עצמו (שיווק, חשבונות)? משאירים את הלקוח ריק. השעות ייספרו לעסק כולו.", font(10, color=MUTED))

    I = lambda c: f"'הכנסות'!${c}$6:${c}${LAST}"
    X = lambda c: f"'הוצאות'!${c}$6:${c}${LAST}"
    H = lambda c: f"'שעות'!${c}$6:${c}${LAST}"
    B = lambda c: f"'הבית'!${c}$6:${c}${LAST}"
    MON = "'לוח בקרה'!$L$2"
    MNUM = f"MATCH({MON},'חודשים'!$B$6:$B$17,0)"
    FROM, TO = f"DATE({YEAR},1,1)", f"DATE({YEAR},{MNUM}+1,1)"
    span = lambda col: f'{col},">="&{FROM},{col},"<"&{TO}'

    # ---- the calculation: one line for the year, then a line for every level of monthly income
    ASIDE = "'חישובים'!$B$2"
    for i, h in enumerate(["", "income", "expenses", "profit", "months", "salary", "ni base", "low", "high", "ni", "health", "tax", "pension", "hishtalmut", "net", "net a month"]):
        calc.cell(4, 1 + i, h)
    bands = lambda x: f"SUMPRODUCT(({x}>'מספרי המס'!$C$6:$C$11)*({x}-'מספרי המס'!$C$6:$C$11)*'מספרי המס'!$E$6:$E$11)"
    def line(r, income, cost, months, salary):
        calc[f"B{r}"], calc[f"C{r}"], calc[f"E{r}"], calc[f"F{r}"] = income, cost, months, salary
        calc[f"D{r}"] = f"=MAX(0,B{r}-C{r})"
        calc[f"G{r}"] = f"=IF(D{r}=0,0,IF(F{r}>0,D{r}/E{r},MAX({MINI},D{r}/E{r})))"
        calc[f"H{r}"] = f"=MIN(G{r},MAX(0,{LOW}-F{r}))"
        calc[f"I{r}"] = f"=MIN(G{r}-H{r},MAX(0,{TOP}-MAX(F{r},{LOW})))"
        calc[f"J{r}"] = f"=(H{r}*{NL}+I{r}*{NH})*E{r}"
        calc[f"K{r}"] = f"=(H{r}*{HL}+I{r}*{HH})*E{r}"
        job, all_ = f"(F{r}*12)", f"(F{r}*12+MAX(0,D{r}-{DED}*J{r}))"
        calc[f"L{r}"] = f"=IF({TAXPCT}>0,MAX(0,{TAXPCT}*B{r}-J{r}-K{r}),MAX(0,{bands(all_)}-{POINTS}*{POINT})-MAX(0,{bands(job)}-{POINTS}*{POINT}))"
        calc[f"M{r}"] = f"=IF({PENPCT}>0,{PENPCT}*D{r},{P1}*MIN(D{r},{PT1})+{P2}*MAX(0,MIN(D{r},{PT2})-{PT1}))"
        calc[f"N{r}"] = f"={HISH}*D{r}"
        calc[f"O{r}"] = f"=B{r}-C{r}-SUM(J{r}:N{r})"
        calc[f"P{r}"] = f"=O{r}/12"
    line(5, f"=IF({INCY}>0,{INCY},'לוח בקרה'!$P$3)", f"=IF({EXPY}>0,{EXPY},'לוח בקרה'!$P$8)", f"=13-IF({OPENED}>0,{OPENED},1)", f"={JOB}+0")
    calc["A2"] = "set aside, share of income"; calc["B2"] = "=IF(B5>0,SUM(J5:N5)/B5,0)"
    for block, salary in ((0, f"={JOB}+0"), (1, 0)):
        for i in range(GRID):
            line(10 + block * (GRID + 5) + i, (i + 1) * 500 * 12, "='לוח בקרה'!$P$7*12", 12, salary)
    def needed(block, need):   # the lowest monthly income that leaves this much after everything
        a = 10 + block * (GRID + 5); rng = f"$P${a}:$P${a+GRID-1}"
        return f'(COUNTIF({rng},"<"&{need})+1)*500'
    # what the home needs from the business: with the other income, and without it
    calc["D2"] = "need with job"; calc["E2"] = "=MAX(0,'לוח בקרה'!$P$9-'לוח בקרה'!$P$10)"; calc["F2"] = f"={needed(0, 'E2')}"
    calc["G2"] = "need without"; calc["H2"] = "='לוח בקרה'!$P$9"; calc["I2"] = f"={needed(1, 'H2')}"
    calc["J2"] = "avg client price"; calc["K2"] = "=IF(COUNT('לקוחות'!$C$6:$C$20)>0,AVERAGE('לקוחות'!$C$6:$C$20),0)"
    NEED, NEED0, PRICE = "'חישובים'!$F$2", "'חישובים'!$I$2", "'חישובים'!$K$2"

    # ---- months
    head(mo, "חודשים", "הגיליון הזה מתמלא לבד. אין צורך לכתוב בו.")
    log(mo, ["חודש", "מתאריך", "נכנס", "יצא", "לשים בצד", "נשאר לפני משכורת", "משכורת", "נשאר בעסק", "שעות", "לשעה, לפני מסים", "מע״מ להעביר", "הוצאות הבית", "הכנסה אחרת", "נשאר אחרי הכול"], set(),
        {1: DATE, **{i: NIS0 for i in (2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13)}, 8: '0.0;-0.0;"–"'}, 12)
    for i, m in enumerate(MONTHS):
        r = 6 + i; mo[f"B{r}"] = m; mo[f"C{r}"] = f"=DATE({YEAR},{i+1},1)"
        rng = lambda col: f'{col},">="&C{r},{col},"<"&DATE({YEAR},{i+2},1)'
        mo[f"D{r}"] = f'=SUMIFS({I("E")},{I("F")},"שולם",{rng(I("B"))})'
        mo[f"E{r}"] = f'=SUMIFS({X("E")},{rng(X("B"))})'
        mo[f"F{r}"] = f"=D{r}*{ASIDE}"
        mo[f"G{r}"] = f"=D{r}-E{r}-F{r}"
        mo[f"H{r}"] = f"=IF(D{r}+E{r}>0,{PAY}+0,0)"
        mo[f"I{r}"] = f"=G{r}-H{r}"
        mo[f"J{r}"] = f'=SUMIFS({H("D")},{rng(H("B"))})'
        mo[f"K{r}"] = f'=IF(J{r}>0,(D{r}-E{r})/J{r},"")'
        mo[f"L{r}"] = f'=IF({REG},SUMIFS({I("G")},{I("F")},"שולם",{rng(I("B"))})-SUMIFS({X("G")},{rng(X("B"))}),0)'
        mo[f"M{r}"] = f'=SUMIFS({B("F")},{B("C")},"יצא",{rng(B("B"))})'
        mo[f"N{r}"] = f'=SUMIFS({B("F")},{B("C")},"נכנס",{rng(B("B"))})'
        mo[f"O{r}"] = f"=G{r}+N{r}-M{r}"
    put(mo, "B18", "סך הכול", font(11, True), bg=CALC)
    for c in "DEFGHIJLMNO":
        put(mo, f"{c}18", f"=SUM({c}6:{c}17)", font(11, True), bg=CALC, nf="0.0" if c == "J" else NIS)
    put(mo, "C18", None, bg=CALC); put(mo, "K18", '=IF(J18>0,(D18-E18)/J18,"")', font(11, True), bg=CALC, nf=NIS)
    put(mo, "B20", "״לשים בצד״ = מס, ביטוח לאומי, פנסיה וקרן השתלמות, לפי הגיליון ״כמה באמת שלי״. מע״מ נספר בנפרד, הוא אף פעם לא היה שלך.", font(10, color=MUTED))

    # ---- clients
    head(cl, "לקוחות", "כותבים שם ומחיר חודשי. כל השאר מתמלא לבד, מתחילת השנה ועד סוף החודש שנבחר בלוח הבקרה.")
    log(cl, ["לקוח", "מחיר חודשי", "חידוש", "שילם או חייב", "הוצאות עליו", "שעות", "נשאר לשעה", "מה זה אומר"], {0, 1, 2},
        {1: NIS, 2: DATE, 3: NIS, 4: NIS, 5: "0.0", 6: NIS}, CLIENTS)
    for r in range(6, 6 + CLIENTS):
        cl[f"E{r}"] = f'=IF(B{r}="","",SUMIFS({I("E")},{I("C")},B{r},{span(I("B"))}))'
        cl[f"F{r}"] = f'=IF(B{r}="","",SUMIFS({X("E")},{X("F")},B{r},{span(X("B"))}))'
        cl[f"G{r}"] = f'=IF(B{r}="","",SUMIFS({H("D")},{H("C")},B{r},{span(H("B"))}))'
        cl[f"H{r}"] = f'=IF(B{r}="","",IF(G{r}>0,(E{r}-F{r})/G{r},""))'
        cl[f"I{r}"] = (f'=IF(B{r}="","",IF(H{r}="","חסרות שעות, אי אפשר לדעת",IF({HOUR}=0,"חסר יעד לשעה בהגדרות",'
                       f'IF(H{r}>={HOUR},"משאיר מספיק","כדאי לבדוק: מחיר, היקף או זמן"))))')
    cl.conditional_formatting.add(f"H6:I{5+CLIENTS}", FormulaRule(formula=['LEFT($I6,4)="כדאי"'], font=Font(bold=True, color=GOLD)))
    positive(cl, f"C6:C{5+CLIENTS}"); dates(cl, f"D6:D{5+CLIENTS}")

    # ---- dashboard
    d = dash; M = lambda c: f"INDEX('חודשים'!${c}$6:${c}$17,{MNUM})"
    heights = {1: 10, 2: 34, 3: 20, 4: 8, 5: 22, 6: 40, 7: 22, 8: 10, 9: 22, 10: 36, 11: 30, 12: 10, 13: 24, 14: 32, 15: 24, 16: 24, 17: 24, 18: 10, 19: 26}
    for r, h in heights.items(): d.row_dimensions[r].height = h
    put(d, "B2", "לוח הבקרה של העסק", font(22, True))
    put(d, "B3", ("נתונים לדוגמה בלבד. הלקוחות והמספרים מומצאים." if sample else "חצי שעה, פעם בחודש."), font(11, True if sample else False, GOLD if sample else MUTED))
    put(d, "K2", "חודש:", font(12, True), al("left"))
    d.merge_cells("L2:M2"); put(d, "L2", "דצמבר" if sample else "ינואר", font(14, True), al("center"), WHITE); d["M2"].fill = fill(WHITE)
    choice(d, "L2", "'חודשים'!$B$6:$B$17"); d.merge_cells("K3:M3"); put(d, "K3", "כאן בוחרים חודש", font(9, color=MUTED), al("center"))

    # the one next step
    box(d, "B5:M7", INK)
    for r in (5, 6, 7): d.merge_cells(f"B{r}:M{r}")
    put(d, "B5", "הצעד הבא", font(11, True, SOFT), al(), INK)
    late = f'MATCH("באיחור",{I("J")},0)'
    weak = f"MATCH(\"כדאי*\",'לקוחות'!$I$6:$I${5+CLIENTS},0)"
    bad = f"MATCH(\"לעצור*\",'קמפיינים'!$N$6:$N${5+CAMPS},0)"
    # year end at the pace of the last three months, counting only months that had income
    pace = f"SUMIFS('חודשים'!$D$6:$D$17,'חודשים'!$C$6:$C$17,\">=\"&DATE({YEAR},{MNUM}-2,1),'חודשים'!$C$6:$C$17,\"<\"&{TO})/MAX(1,P5)"
    ytd = f"SUMIFS('חודשים'!$D$6:$D$17,'חודשים'!$C$6:$C$17,\"<\"&{TO})"
    put(d, "P2", f"={ytd}", font(9, color=CREAM)); put(d, "P3", f"=P2+(12-{MNUM})*{pace}", font(9, color=CREAM))
    put(d, "P4", f"=IF({CAP}>0,P2/{CAP},0)", font(9, color=CREAM))
    put(d, "P5", f"=COUNTIFS('חודשים'!$C$6:$C$17,\">=\"&DATE({YEAR},{MNUM}-2,1),'חודשים'!$C$6:$C$17,\"<\"&{TO},'חודשים'!$D$6:$D$17,\">0\")", font(9, color=CREAM))
    put(d, "P6", f"=COUNTIFS('חודשים'!$C$6:$C$17,\">=\"&DATE({YEAR},{MNUM}-2,1),'חודשים'!$C$6:$C$17,\"<\"&{TO},'חודשים'!$D$6:$D$17,\">0\",'חודשים'!$I$6:$I$17,\">0\")", font(9, color=CREAM))
    last3 = f"'חודשים'!$C$6:$C$17,\">=\"&DATE({YEAR},{MNUM}-2,1),'חודשים'!$C$6:$C$17,\"<\"&{TO}"
    avg = lambda col: f"SUMIFS('חודשים'!${col}$6:${col}$17,{last3})/MAX(1,COUNTIFS({last3},'חודשים'!${col}$6:${col}$17,\">0\"))"
    put(d, "P7", f"={avg('E')}", font(9, color=CREAM))    # business expenses, a month
    put(d, "P8", f"=SUMIFS('חודשים'!$E$6:$E$17,'חודשים'!$C$6:$C$17,\"<\"&{TO})+(12-{MNUM})*P7", font(9, color=CREAM))
    put(d, "P9", f"={avg('M')}", font(9, color=CREAM)); put(d, "P10", f"={avg('N')}", font(9, color=CREAM)); put(d, "P11", f"={avg('J')}", font(9, color=CREAM))
    put(d, "B6", f'=IF(COUNT({I("E")})=0,"לרשום את ההכנסה הראשונה בגיליון ״הכנסות״",'
                 f'IF({KIND}="עוד אין תיק","לפתוח תיק ברשויות, לפני שגובים עוד תשלום",'
                 f'IF(AND({KIND}="עוסק פטור",{CAP}>0,P3>={CAP}),"לדבר עם רואה החשבון על מעבר לעוסק מורשה",'
                 f'IF(ISNUMBER({late}),"לשלוח תזכורת תשלום: "&INDEX({I("C")},{late}),'
                 f'IF(ISNUMBER({weak}),"לבדוק את המחיר או ההיקף: "&INDEX(\'לקוחות\'!$B$6:$B${5+CLIENTS},{weak}),'
                 f'IF(ISNUMBER({bad}),"לעצור ולבדוק את הקמפיין: "&INDEX(\'קמפיינים\'!$B$6:$B${5+CAMPS},{bad}),'
                 f'"הכול מסודר. לקבוע ביומן את סגירת החודש הבא"))))))', font(18, True, CREAM), al(), INK)
    put(d, "B7", f'=IF(COUNT({I("E")})=0,"מכאן הלוח מתמלא לבד",'
                 f'IF({KIND}="עוד אין תיק","השיעור ״פותחים תיק באינטרנט״ מסביר צעד אחר צעד",'
                 f'IF(AND({KIND}="עוסק פטור",{CAP}>0,P3>={CAP}),"בקצב הזה עוברים את התקרה השנה",'
                 f'IF(ISNUMBER({late}),""&TEXT(INDEX({I("H")},{late}),"#,##0")&" ₪ שהיו אמורים כבר להגיע",'
                 f'IF(ISNUMBER({weak}),"נשאר ממנו פחות לשעה ממה שהגדרת",'
                 f'IF(ISNUMBER({bad}),"הוא עלה יותר ממה שהחזיר",'
                 f'"אף תשלום לא מאחר, ואין לקוח או קמפיין שצריך לבדוק"))))))', font(11, color="CFC6B8"), al(), INK)

    # four numbers
    tiles = [("B", "D", "נכנס החודש", f"={M('D')}", "רק מה שכבר בחשבון"), ("E", "G", "יצא החודש", f"={M('E')}", "כל ההוצאות של העסק"),
             ("H", "J", "לשים בצד", f"={M('F')}", "מסים, פנסיה וחיסכון"), ("K", "M", "נשאר", f"={M('G')}", "לפני המשכורת שלך")]
    gap = Side(style="thick", color=CREAM)
    def card(a, b, r1, r2, bg=WHITE):
        for r in range(r1, r2 + 1):
            for c in range(ord(a), ord(b) + 1):
                x = d[f"{chr(c)}{r}"]; x.fill = fill(bg)
                # the sheet runs right to left, so the end of a card is its left border on screen
                x.border = Border(right=gap if chr(c) == b and b != "M" else None)
    for a, b, name, f, note in tiles:
        card(a, b, 9, 11)
        for r in (9, 10, 11): d.merge_cells(f"{a}{r}:{b}{r}")
        gold = name == "נשאר"
        put(d, f"{a}9", name, font(11, True, MUTED), al("center")); put(d, f"{a}10", f, font(22, True, GOLD if gold else INK), al("center"), nf=NIS)
        put(d, f"{a}11", note, font(9, color=MUTED), al("center", "top"))

    # is it profitable / the ceiling
    card("B", "G", 13, 17); card("H", "M", 13, 17)
    for a, b in (("B", "G"), ("H", "M")):
        for r in range(13, 18): d.merge_cells(f"{a}{r}:{b}{r}")
    put(d, "B13", "העסק רווחי?", font(11, True, MUTED))
    put(d, "B14", '=IF(P5=0,"עוד אין נתונים",IF(P5<3,"עוד מוקדם לדעת",IF(P6=3,"כן, שלושה חודשים ברצף",IF(P6=0,"עוד לא","לא בכל חודש"))))', font(17, True))
    put(d, "B15", f'="החודש, אחרי הכול וגם אחרי המשכורת שלך: "&TEXT({M("I")},"#,##0")&" ₪"', font(11))
    put(d, "B16", f'=IF({M("J")}>0,"לכל שעת עבודה, לפני מסים: "&TEXT({M("K")},"#,##0")&" ₪","לכל שעת עבודה: חסרות שעות בגיליון ״שעות״")', font(11))
    put(d, "B17", f'=IF(AND({CUSH}>0,P7+P9>0),"הכרית מספיקה ל-"&TEXT({CUSH}/(P7+P9),"0.0")&" חודשים של עסק ובית","הכרית: למלא שורה ב״הגדרות״")', font(11))
    put(d, "H13", f'=IF({KIND}="עוסק מורשה","מתחילת השנה","כמה נשאר עד תקרת עוסק פטור")', font(11, True, MUTED))
    put(d, "H14", f'=IF({KIND}="עוסק מורשה",""&TEXT(P2,"#,##0")&" ₪",IF({CAP}>0,""&TEXT(MAX(0,{CAP}-P2),"#,##0")&" ₪","חסרה תקרה בהגדרות"))', font(17, True))
    put(d, "H15", f'=IF({KIND}="עוסק מורשה","מע״מ להעביר על החודש: "&TEXT({M("L")},"#,##0")&" ₪",'
                  'TEXT(P4,"0%")&" מהתקרה כבר נוצלו")', font(11, True, GOLD))
    put(d, "H16", '="נכנס מתחילת השנה: "&TEXT(P2,"#,##0")&" ₪"', font(11))
    put(d, "H17", f'="בקצב הזה, עד סוף השנה: "&TEXT(P3,"#,##0")&" ₪"', font(11))

    # the business and the home together
    card("B", "M", 19, 24)
    for r, h in {19: 24, 20: 20, 21: 32, 22: 8, 23: 24, 24: 24, 25: 10}.items(): d.row_dimensions[r].height = h
    d.merge_cells("B19:M19"); put(d, "B19", "העסק והבית ביחד, החודש", font(12, True))
    for a, b, name, f in (("B", "D", "נשאר מהעסק", f"={M('G')}"), ("E", "G", "הכנסה אחרת", f"={M('N')}"), ("H", "J", "הוצאות הבית", f"={M('M')}"), ("K", "M", "נשאר אחרי הכול", f"={M('O')}")):
        for r in (20, 21): d.merge_cells(f"{a}{r}:{b}{r}")
        put(d, f"{a}20", name, font(10, True, MUTED), al("center")); put(d, f"{a}21", f, font(17, True, GOLD if a == "K" else INK), al("center"), nf=NIS)
    for r in (23, 24): d.merge_cells(f"B{r}:M{r}")
    money = lambda x: f'IF({x}>{GRID}*500,"יותר מ-"&TEXT({GRID}*500,"#,##0"),"בערך "&TEXT({x},"#,##0"))&" ₪"'
    put(d, "B23", f'=IF(P9=0,"כדי לדעת כמה העסק צריך להכניס, רושמים את הוצאות הבית בגיליון ״הבית״",IF(P10>0,"כדי לכסות את הבית יחד עם ההכנסה האחרת, צריך להיכנס לעסק "&{money(NEED)}&" בחודש","כדי לכסות את הבית, צריך להיכנס לעסק "&{money(NEED0)}&" בחודש"))', font(11))
    put(d, "B24", f'=IF(P9=0,"",IF(P10>0,"כדי לכסות אותו רק מהעסק: "&{money(NEED0)}&" בחודש. ","")&IF({PRICE}>0,"במחיר הממוצע שלך, אלה "&ROUNDUP({NEED0}/{PRICE},0)&" לקוחות","")&". אחרי הוצאות ומסים, בהערכה")', font(11, True, GOLD))

    # who has not paid yet
    card("I", "M", 26, 38)
    d.merge_cells("I26:M26"); put(d, "I26", "מי עוד לא שילם", font(12, True))
    for k in range(1, 9):
        r = 26 + k; d.row_dimensions[r].height = 22
        d.merge_cells(f"I{r}:K{r}"); d.merge_cells(f"L{r}:M{r}")
        at = f'MATCH({k},{I("I")},0)'
        put(d, f"I{r}", f'=IFERROR(INDEX({I("C")},{at}),{chr(34)*2 if k > 1 else chr(34)+"אין חובות פתוחים"+chr(34)})', font(11), al())
        put(d, f"L{r}", f'=IFERROR(INDEX({I("H")},{at}),"")', font(11, True), al("center"), nf=NIS)
    d.merge_cells("I36:K36"); d.merge_cells("L36:M36")
    put(d, "I36", "סך הכול", font(11, True)); put(d, "L36", f'=SUMIFS({I("H")},{I("F")},"עוד לא")', font(13, True, GOLD), al("center"), nf=NIS)
    d.merge_cells("I37:M37"); put(d, "I37", "כולל מע״מ, אם יש", font(9, color=MUTED))

    # income and expenses by month
    card("B", "H", 26, 38); d.merge_cells("B26:H26"); put(d, "B26", "נכנס ויצא, לפי חודש", font(12, True))
    ch = BarChart(); ch.type = "col"; ch.grouping = "clustered"; ch.gapWidth = 60; ch.overlap = -8
    ch.add_data(Reference(mo, min_col=4, max_col=5, min_row=5, max_row=17), titles_from_data=True)
    ch.set_categories(Reference(mo, min_col=2, min_row=6, max_row=17))
    for s, c in zip(ch.series, (INK, "B98A3A")):
        s.graphicalProperties = GraphicalProperties(solidFill=c); s.graphicalProperties.line.noFill = True
    txt = lambda size: RichText(p=[Paragraph(pPr=ParagraphProperties(defRPr=CharacterProperties(sz=size, solidFill=MUTED, latin=DFont(typeface="Arial"))), endParaRPr=CharacterProperties())])
    ch.roundedCorners = False; ch.legend.position = "t"; ch.legend.overlay = False; ch.legend.txPr = txt(1000)
    ch.x_axis.delete = False; ch.y_axis.delete = False; ch.x_axis.scaling.orientation = "maxMin"
    ch.x_axis.txPr = txt(800); ch.y_axis.txPr = txt(900); ch.y_axis.number_format = "#,##0"; ch.y_axis.numFmt.sourceLinked = False
    ch.y_axis.majorGridlines.spPr = GraphicalProperties(ln=LineProperties(solidFill=LINE, w=6350))
    ch.x_axis.graphicalProperties = GraphicalProperties(ln=LineProperties(solidFill=LINE)); ch.y_axis.graphicalProperties = GraphicalProperties(ln=LineProperties(noFill=True))
    ch.graphical_properties = GraphicalProperties(solidFill=WHITE, ln=LineProperties(noFill=True))
    ch.width, ch.height = 14.2, 9.0; d.add_chart(ch, "B27")
    for r in range(35, 39): d.row_dimensions[r].height = 22
    d.row_dimensions[39].height = d.row_dimensions[40].height = 4; d.row_dimensions[41].height = 4

    # which client leaves what
    d.row_dimensions[42].height = 26; card("B", "M", 42, 52)
    d.merge_cells("B42:M42"); put(d, "B42", "איזה לקוח באמת משאיר כסף", font(12, True))
    cols = [("B", "D", "לקוח", "B", None), ("E", "F", "שילם או חייב", "E", NIS), ("G", "G", "הוצאות", "F", NIS), ("H", "H", "שעות", "G", "0.0"), ("I", "I", "לשעה", "H", NIS), ("J", "M", "מה זה אומר", "I", None)]
    for r in range(43, 52):
        d.row_dimensions[r].height = 22
        for a, b, name, src, nf in cols:
            if a != b: d.merge_cells(f"{a}{r}:{b}{r}")
            for c in range(ord(a), ord(b) + 1): d[f"{chr(c)}{r}"].border = under
            h = "right" if name in ("לקוח", "מה זה אומר") else "center"
            if r == 43: put(d, f"{a}{r}", name, font(10, True, MUTED), al(h))
            else: put(d, f"{a}{r}", f"=IF('לקוחות'!$B{r-38}=\"\",\"\",'לקוחות'!{src}{r-38})", font(11, a == "I"), al(h), nf=nf)
    d.merge_cells("B52:M52"); put(d, "B52", "מתחילת השנה ועד סוף החודש שנבחר. שמונת הלקוחות הראשונים. כל השאר בגיליון ״לקוחות״.", font(9, color=MUTED))
    d.conditional_formatting.add("I44:M51", FormulaRule(formula=['LEFT($J44,4)="כדאי"'], font=Font(bold=True, color=GOLD)))
    d.column_dimensions["P"].hidden = True
    d.print_area = "A1:N53"; d.page_setup.orientation = "portrait"; d.page_setup.paperSize = 9
    d.page_setup.fitToWidth = 1; d.page_setup.fitToHeight = 1; d.sheet_properties.pageSetUpPr.fitToPage = True

    # air inside the cards
    for r in [5, 6, 7, *range(13, 18), *range(19, 25), *range(26, 39), *range(42, 53)]:
        for col in "BHIJ":
            c = d[f"{col}{r}"]
            if type(c).__name__ == "Cell" and c.value is not None and c.alignment.horizontal == "right": c.alignment = al(pad=1)

    # ---- how much of it is really mine
    head(my, "כמה באמת שלי", "כותבים כמה נכנס, ורואים לאן כל שקל הולך. לפי הקצב שלך השנה, בהערכה.")
    A5 = {c: f"'חישובים'!${c}$5" for c in "BCJKLMN"}
    part = lambda *cs: f"IF({A5['B']}>0,({'+'.join(A5[c] for c in cs)})/{A5['B']},0)"
    my.row_dimensions[5].height = 32
    put(my, "B5", "כמה נכנס לחשבון?", font(14, True)); put(my, "C5", 3000 if sample else None, font(16, True), al("center"), WHITE, NIS); my["C5"].border = under
    put(my, "D5", f'=IF({REG},"הסכום המלא, כולל מע״מ","הסכום ששולם לך")', font(10, color=MUTED)); positive(my, "C5")
    for i, h in enumerate(["לאן זה הולך", "מהתשלום הזה", None, "השנה, לפי הקצב", "מכל 100 ₪", "למה זה חשוב"]):
        put(my, f"{'BCDEFG'[i]}7", h, font(11, True, CREAM), al("right" if i in (0, 5) else "center", wrap=True), INK)
    my["D7"] = f'="בחודש "&{MON}'; my.row_dimensions[7].height = 26
    base = f"(C5/IF({REG},1+{VAT},1))"
    split = [
        ("מע״מ", "=C5-" + base, f"={M('L')}", None, None, None),
        ("הוצאות העסק", f"={base}*{part('C')}", f"={M('E')}", f"={A5['C']}", part("C"), "מה שעולה להפעיל את העסק. שומרים קבלה על כל דבר, כי הוצאה מוכרת מקטינה את המס."),
        ("ביטוח לאומי ובריאות", f"={base}*{part('J','K')}", f"={M('D')}*{part('J','K')}", f"={A5['J']}+{A5['K']}", part("J", "K"), "חובה. נותן ביטוח בריאות וזכויות כמו דמי לידה, לפי ההכנסה שעליה שילמת. משלמים בכל חודש."),
        ("מס הכנסה", f"={base}*{part('L')}", f"={M('D')}*{part('L')}", f"={A5['L']}", part("L"), "חובה, לפי הרווח ולא לפי מה שנכנס. אין מעסיק שמוריד אותו בשבילך, אז שמים בצד מראש."),
        ("פנסיה", f"={base}*{part('M')}", f"={M('D')}*{part('M')}", f"={A5['M']}", part("M"), "חובה מגיל 21 עד 60. אין מעסיק שמפקיד בשבילך, אז אם לא מפקידים, אין. ההפקדה גם מקטינה את המס."),
        ("קרן השתלמות", f"={base}*{part('N')}", f"={M('D')}*{part('N')}", f"={A5['N']}", part("N"), "בחירה. חיסכון שאפשר למשוך אחרי שש שנים, בלי מס על הרווחים עד תקרה. קודם בונים כרית, ואז מתחילים."),
        ("באמת שלך", "=C5-SUM(C8:C13)", f"={M('G')}", "=" + A5["B"] + "-SUM(E9:E13)", None, "מכאן יוצאת המשכורת שלך. מה שנשאר אחריה נשאר בעסק."),
    ]
    for i, (name, now, month, year, share, why) in enumerate(split):
        r = 8 + i; last = i == 6; my.row_dimensions[r].height = 34
        put(my, f"B{r}", name, font(12, True, GOLD if last else INK), al(pad=1), CALC if last else WHITE)
        for c, f in (("C", now), ("D", month), ("E", year)): put(my, f"{c}{r}", f, font(12, c == "C" or last, GOLD if last else INK), al("center"), CALC if last else WHITE, NIS)
        put(my, f"F{r}", f"=100*{share}" if share else ("=IF(" + A5["B"] + ">0,100-SUM(F9:F13),0)" if last else None), font(12, last, GOLD if last else INK), al("center"), CALC if last else WHITE, NIS)
        put(my, f"G{r}", why, font(10, color=MUTED), al(wrap=True), CALC if last else WHITE)
        for c in "BCDEFG": my[f"{c}{r}"].border = under
    my["G8"] = f'=IF({REG},"הכסף הזה של המדינה, הוא רק עובר דרכך. מי שמוציאים אותו, מגלים חור ביום הדיווח.","עוסק פטור לא גובה מע״מ, וגם לא מקבל בחזרה מע״מ על קניות.")'
    my["B15"].font = font(10, color=MUTED); my["B15"].alignment = al()
    my["B15"] = f'=IF({A5["B"]}=0,"עוד אין מספרים. רושמים הכנסה ראשונה, או כותבים הכנסה צפויה לשנה בגיליון ״הגדרות״.","הערכה בלבד. האחוזים משתנים כשההכנסה משתנה, אז מסתכלים כאן פעם בחודש.")'
    put(my, "B17", "כמה כסף אמור לחכות בצד עכשיו", font(14, True)); my.row_dimensions[17].height = 26
    for i, h in enumerate(["בשביל מה", "הצטבר השנה", "כבר שולם או הופקד", "צריך לחכות בצד"]):
        put(my, f"{'BCDE'[i]}18", h, font(11, True, CREAM), al("center" if i else "right", wrap=True), INK)
    my.row_dimensions[18].height = 32
    kept = [("מע״מ", f"=SUMIFS('חודשים'!$L$6:$L$17,'חודשים'!$C$6:$C$17,\"<\"&{TO})")] + [(n, f"='לוח בקרה'!$P$2*{part(*c)}") for n, c in (("ביטוח לאומי ובריאות", "JK"), ("מס הכנסה", "L"), ("פנסיה", "M"), ("קרן השתלמות", "N"))]
    for i, (name, f) in enumerate(kept):
        r = 19 + i; my.row_dimensions[r].height = 22
        put(my, f"B{r}", name, bg=CALC); put(my, f"C{r}", f, a=al("center"), bg=CALC, nf=NIS)
        put(my, f"D{r}", 531 if sample and i == 1 else None, a=al("center"), bg=WHITE, nf=NIS); put(my, f"E{r}", f"=MAX(0,C{r}-D{r})", font(11, True), al("center"), CALC, NIS)
        for c in "BCDE": my[f"{c}{r}"].border = under
    positive(my, "D19:D23")
    put(my, "B24", "סך הכול", font(12, True), bg=CALC)
    for c in "CDE": put(my, f"{c}24", f"=SUM({c}19:{c}23)", font(12, True, GOLD if c == "E" else INK), al("center"), CALC, NIS)
    put(my, "G19", "הכי פשוט: חשבון נפרד, ומכל תשלום שנכנס מעבירים אליו את החלק הזה באותו יום.", font(10, color=MUTED), al(wrap=True))
    put(my, "B26", f'="לפי סוג העסק שלך: "&{KIND}', font(14, True)); my.row_dimensions[26].height = 26
    kinds = [
        (f'"התקרה: נכנסו השנה "&TEXT(\'לוח בקרה\'!$P$2,"#,##0")&" ₪, מתוך "&TEXT({CAP},"#,##0")&" ₪ שמותר. מי שעוברים אותה צריכים לעבור לעוסק מורשה."',
         f'"מע״מ: גובים "&TEXT({VAT},"0%")&" מעל המחיר, מורידים את המע״מ ששולם על קניות לעסק, ומעבירים את ההפרש."', '"קודם פותחים תיק: מע״מ, מס הכנסה וביטוח לאומי. עד אז, כל המספרים כאן הם תכנון בלבד."'),
        ('"אין החזר מע״מ על קניות, אז ההוצאה שלך היא המחיר המלא."', '"בקניות לעסק מבקשים חשבונית מס. בלעדיה אי אפשר להוריד את המע״מ. בודקים עם רואה החשבון מה מוכר ובכמה."', '"עוסק פטור: בלי מע״מ, עד תקרה שנתית. מתאים להרבה התחלות."'),
        ('"על כל תשלום מוציאים קבלה, ולא חשבונית מס."', '"על כל תשלום מוציאים חשבונית מס וקבלה. לעסקים אפשר לומר מחיר בתוספת מע״מ, וללקוח פרטי אומרים מחיר סופי."', '"עוסק מורשה: גובים מע״מ ומורידים מע״מ על קניות. אפשר לבחור בו גם מההתחלה."'),
        ('"עד 31 בינואר מדווחים למע״מ כמה נכנס בשנה שעברה."', '"מדווחים ומשלמים מע״מ פעם בחודש או פעם בחודשיים, לפי מה שנקבע בתיק."', '"לא בטוחים? זו שאלה טובה לפגישה ראשונה עם רואה חשבון."'),
    ]
    for i, (free, reg, none) in enumerate(kinds):
        r = 27 + i; my.row_dimensions[r].height = 24; my.merge_cells(f"B{r}:G{r}")
        put(my, f"B{r}", f'=IF({REG},{reg},IF({KIND}="עוד אין תיק",{none},{free}))', font(11), al(pad=1), WHITE); box(my, f"B{r}:G{r}", WHITE)
    put(my, "B32", "מידע כללי וכלי לתכנון, לא ייעוץ מס. המספרים ל-2026 והמקורות בגיליון ״מספרי המס״. לפני שמפקידים או משלמים, בודקים עם רואה חשבון.", font(10, color=MUTED))

    put(my, "B33", "מספרי הפנסיה וקרן ההשתלמות עוד מחכים לאימות מול מקור רשמי ורואה חשבון.", font(10, True, GOLD))

    # ---- is it profitable, and is the price right
    head(chk, "רווח ותמחור", "שש בדיקות על העסק, ואז בדיקה של המחיר לפני שאומרים אותו ללקוח.")
    for r in range(5, 12):
        chk.merge_cells(f"D{r}:E{r}"); chk.merge_cells(f"F{r}:I{r}"); chk.row_dimensions[r].height = 26
    for c, h in (("B", "הבדיקה"), ("C", "המספר שלך"), ("D", "התשובה"), ("F", "מה עושים")):
        put(chk, f"{c}5", h, font(11, True, CREAM), al("right" if c in "BF" else "center"), INK)
    box(chk, "E5:E5", INK); box(chk, "G5:I5", INK)
    paid = f"'לקוחות'!$E$6:$E${5+CLIENTS}"; own = f"SUMIFS('קמפיינים'!$L$6:$L${5+CAMPS},'קמפיינים'!$C$6:$C${5+CAMPS},\"העסק שלי\")"
    some = "'לוח בקרה'!$P$5>0"
    six = [
        ("נשאר כסף אחרי הוצאות ומסים, החודש", f"={M('G')}", NIS, some, "C6>0", "כן", "עוד לא", "לראות שזה קורה שלושה חודשים ברצף", "קודם בודקים איזו הוצאה אפשר להוריד, ואז את המחיר"),
        ("נשאר גם אחרי המשכורת שלך", f"={M('I')}", NIS, some, "C7>0", "כן", "עוד לא", "העודף נשאר בעסק, ובונה כרית", "המשכורת גבוהה ממה שהעסק נותן עכשיו. להקטין אותה, או להעלות מחיר"),
        ("כמה נשאר לשעה, על כל השעות", f"={M('K')}", NIS, f"AND(ISNUMBER(C8),{HOUR}>0)", f"C8>={HOUR}", "מספיק", "נמוך מהיעד", "להמשיך לרשום שעות, כדי לשים לב אם זה יורד", "אולי המחיר לא מתאים. בודקים בטבלה כאן למטה, חבילה חבילה"),
        ("כמה מהכסף מגיע מלקוח אחד", f"=IF(SUM({paid})>0,MAX({paid})/SUM({paid}),\"\")", "0%", "ISNUMBER(C9)", "C9<=0.5", "מתחלק יפה", "תלות בלקוח אחד", "להמשיך בפניות כל שבוע, גם כשיש עבודה", "אם הלקוח הזה עוזב, רוב ההכנסה נעלמת. להביא עוד לקוח לפני שמגדילים אותו"),
        ("העסק לבד מכסה את הבית, החודש", f"={M('G')}-{M('M')}", NIS, f"AND({some},{M('M')}>0)", "C10>=0", "כן", "עוד לא", "אפשר להתחיל לחשוב כמה תלות יש במקור האחר", "זה בסדר בהתחלה. בלוח הבקרה כתוב כמה צריך להיכנס"),
        ("הקמפיינים לעסק שלך, ביחד", f"={own}", NIS, f"COUNTIFS('קמפיינים'!$C$6:$C${5+CAMPS},\"העסק שלי\",'קמפיינים'!$E$6:$E${5+CAMPS},\">0\")>0", "C11>0", "החזירו את עצמם", "עוד לא החזירו", "לבדוק איזה קמפיין הביא את זה, ולהמשיך אותו", "לפתוח את ״קמפיינים״ ולראות מה לעצור ומה לשנות"),
    ]
    for i, (name, num, nf, ready, good, yes, no, do_yes, do_no) in enumerate(six):
        r = 6 + i
        put(chk, f"B{r}", name, font(11, True), bg=WHITE); put(chk, f"C{r}", num, font(12, True), al("center"), WHITE, nf)
        put(chk, f"D{r}", f'=IF({ready},IF({good},"{yes}","{no}"),"חסרים נתונים")', font(11), al("center"), WHITE)
        put(chk, f"F{r}", f'=IF({ready},IF({good},"{do_yes}","{do_no}"),"")', font(11, color=MUTED), al(), WHITE); box(chk, f"G{r}:I{r}", WHITE); box(chk, f"E{r}:E{r}", WHITE)
        for c in "BCDEFGHI": chk[f"{c}{r}"].border = under
        chk.conditional_formatting.add(f"D{r}", FormulaRule(formula=[f'$D${r}="{no}"'], font=Font(bold=True, color=GOLD)))
    put(chk, "B13", "המחיר שלך מספיק?", font(14, True)); chk.row_dimensions[13].height = 28
    for i, h in enumerate(["חבילה או הצעה", "מחיר בחודש", "שעות בחודש", "הוצאות עליה", "נשאר לשעה", "המחיר הכי נמוך", None, "מה זה אומר"]):
        put(chk, f"{'BCDEFGHI'[i]}14", h, font(11, True, CREAM), al("right" if i in (0, 7) else "center", wrap=True), INK)
    chk["H14"] = f'=IF({REG},"המחיר עם מע״מ","המחיר ללקוח")'; chk.row_dimensions[14].height = 32
    # general expenses (not for one client) spread over the hours sold to clients
    GEN, SOLD = "$K$14", "$K$15"
    put(chk, "K15", f"=SUMIFS({H('D')},{H('C')},\"<>\",{span(H('B'))})", font(9, color=CREAM))
    put(chk, "K14", f"=IF(K15>0,(SUMIFS({X('E')},{span(X('B'))})-SUMIFS({X('E')},{X('F')},\"<>\",{span(X('B'))}))/K15,0)", font(9, color=CREAM))
    put(chk, "K16", f"=IF('לוח בקרה'!$P$11>0,K15/MAX(1,COUNTIFS('חודשים'!$C$6:$C$17,\"<\"&{TO},'חודשים'!$J$6:$J$17,\">0\")),0)", font(9, color=CREAM))
    chk.column_dimensions["K"].hidden = True
    packs = [("ניהול סושיאל, בסיסי", 1800, 12, 0), ("סושיאל עם יום צילום", 3000, 30, 600), ("קמפיין לידים", 1500, 8, 0)] if sample else []
    for i in range(PACKS):
        r = 15 + i; chk.row_dimensions[r].height = 24
        vals = packs[i] if i < len(packs) else (None,) * 4
        for c, v, nf in zip("BCDE", vals, (None, NIS, "0.0", NIS)): put(chk, f"{c}{r}", v, a=al("center" if c != "B" else "right"), bg=WHITE, nf=nf)
        ok = f"AND(C{r}<>\"\",D{r}>0)"
        put(chk, f"F{r}", f'=IF({ok},(C{r}-E{r})/D{r}-{GEN},"")', a=al("center"), bg=CALC, nf=NIS)
        put(chk, f"G{r}", f'=IF(AND(D{r}>0,{HOUR}>0),ROUNDUP((D{r}*({HOUR}+{GEN})+E{r})/10,0)*10,"")', font(11, True), al("center"), CALC, NIS)
        put(chk, f"H{r}", f'=IF(C{r}="","",IF({REG},C{r}*(1+{VAT}),C{r}))', a=al("center"), bg=CALC, nf=NIS)
        put(chk, f"I{r}", f'=IF(NOT({ok}),"",IF({HOUR}=0,"חסר יעד לשעה בהגדרות",IF(F{r}>={HOUR},"המחיר מספיק","נמוך מדי: חסרים "&TEXT(G{r}-C{r},"#,##0")&" ₪, או פחות שעות")))', a=al(), bg=CALC)
        for c in "BCDEFGHI": chk[f"{c}{r}"].border = under
    chk.conditional_formatting.add(f"F15:I{14+PACKS}", FormulaRule(formula=['LEFT($I15,4)="נמוך"'], font=Font(bold=True, color=GOLD)))
    positive(chk, f"C15:E{14+PACKS}")
    put(chk, "B22", '=IF(K14>0,"על כל שעת לקוח יש אצלך עוד "&TEXT(K14,"#,##0")&" ₪ הוצאות כלליות (תוכנות, טלפון, פרסום). הן כבר בתוך החישוב.","אחרי שיירשמו שעות והוצאות, הקובץ יוסיף לכל שעה גם את ההוצאות הכלליות.")', font(10, color=MUTED))
    put(chk, "B23", f'=IF(AND(K16>0,\'לוח בקרה\'!$P$9>0),"כדי לחיות רק מהעסק, בכמות השעות שלך היום, כל שעת לקוח צריכה להכניס בערך "&TEXT({NEED0}/K16,"#,##0")&" ₪.","")', font(11, True, GOLD))
    put(chk, "B25", "המחיר נמוך מדי? ארבע דרכים", font(12, True))
    for i, t in enumerate(["להעלות מחיר: ללקוח חדש מיד, ללקוח קיים בחידוש ובהודעה מראש.", "להקטין את מה שכלול: פחות סרטונים, פחות סבבי תיקונים, אותו מחיר.", "לקצר את העבודה: תבניות, יום צילום אחד מרוכז, אישור אחד במקום עשר הודעות.", "להיפרד יפה: רק כשיש כבר מי שמחליף, ולפי מה שכתוב בהסכם."]):
        put(chk, f"B{26+i}", f"{i+1}. {t}", font(11))

    # ---- campaigns
    head(camp, "קמפיינים", "שורה לכל קמפיין, שלך או של לקוח. כותבים כמה יצא ומה חזר, והקובץ אומר אם זה משתלם.")
    log(camp, ["קמפיין", "בשביל מי", "מצב", "כמה יצא", "לידים", "נסגרו", "כמה הם שילמו", "עלות השירות", "לליד", "ללקוח", "נשאר", "על כל 1 ₪", "מה כדאי לעשות"], {0, 1, 2, 3, 4, 5, 6, 7},
        {3: NIS, 6: NIS, 7: NIS, 8: NIS, 9: NIS, 10: NIS, 11: '0.0" ₪"'}, CAMPS)
    put(camp, "B4", "יצא ולידים: ממנהל המודעות. כמה נסגרו וכמה שילמו: רק אצלך. קמפיין לעסק שלך רושמים גם ב״הוצאות״, בסוג ״פרסום״.", font(10, color=MUTED))
    for r in range(6, 6 + CAMPS):
        camp[f"J{r}"] = f'=IF(AND(E{r}>0,F{r}>0),E{r}/F{r},"")'; camp[f"K{r}"] = f'=IF(AND(E{r}>0,G{r}>0),E{r}/G{r},"")'
        camp[f"L{r}"] = f'=IF(OR(E{r}="",G{r}=""),"",H{r}-I{r}-E{r})'; camp[f"M{r}"] = f'=IF(AND(E{r}>0,G{r}<>""),H{r}/E{r},"")'
        camp[f"N{r}"] = (f'=IF(E{r}="","",IF(OR(F{r}="",G{r}=""),"חסרים לידים או סגירות, אי אפשר לדעת",IF(F{r}=0,"אין לידים: לבדוק את המודעה, הקהל והדף",'
                         f'IF(G{r}=0,"יש לידים ואין סגירות: לבדוק את השיחות, לפני עוד תקציב",IF(L{r}<0,IF(D{r}="הסתיים","הסתיים בהפסד: לא חוזרים עליו בלי שינוי","לעצור ולבדוק: עלה יותר ממה שהחזיר"),'
                         f'IF(D{r}="הסתיים","החזיר את עצמו: אפשר לחזור עליו באותו תקציב",IF(G{r}<3,"החזיר את עצמו, אבל מעט סגירות. להמשיך באותו תקציב","משתלם: אפשר להעלות תקציב לאט")))))))')
    camp.conditional_formatting.add(f"L6:N{5+CAMPS}", FormulaRule(formula=['OR(LEFT($N6,5)="לעצור",LEFT($N6,6)="הסתיים")'], font=Font(bold=True, color=GOLD)))
    calc["R4"] = "העסק שלי"
    for i in range(CLIENTS): calc[f"R{5+i}"] = f"=IF('לקוחות'!$B{6+i}=\"\",\"\",'לקוחות'!$B{6+i})"
    choice(camp, f"C6:C{5+CAMPS}", f"'חישובים'!$R$4:$R${4+CLIENTS}")
    choice(camp, f"D6:D{5+CAMPS}", '"פעיל,הסתיים"'); positive(camp, f"E6:I{5+CAMPS}")
    camp.freeze_panes = "C6"
    q = 6 + CAMPS + 1
    put(camp, f"B{q}", "לפני שמעלים קמפיין: כמה מותר לשלם?", font(14, True)); camp.row_dimensions[q].height = 28
    before = [("כמה לקוח אחד משלם בסך הכול", 2500 if sample else None, NIS, True), ("כמה עולה לתת לו את השירות", 500 if sample else None, NIS, True), ("מתוך 10 לידים, כמה נסגרים", 1 if sample else None, "0.0", True), ("תקציב לקמפיין", 600 if sample else None, NIS, True),
              ("הכי הרבה שמותר לשלם על לקוח", f'=IF(C{q+1}="","",C{q+1}-C{q+2})', NIS, False), ("הכי הרבה שמותר לשלם על ליד", f'=IF(OR(C{q+5}="",C{q+3}=""),"",C{q+5}*C{q+3}/10)', NIS, False),
              ("כמה לקוחות צריך כדי להחזיר את התקציב", f'=IF(OR(C{q+5}="",C{q+4}=""),"",IF(C{q+5}<=0,"לא יחזיר",ROUNDUP(C{q+4}/C{q+5},0)))', "0", False)]
    for i, (name, v, nf, white) in enumerate(before):
        r = q + 1 + i; put(camp, f"B{r}", name, font(11, not white), al(wrap=True), CREAM if white else CALC); camp.row_dimensions[r].height = 32
        put(camp, f"C{r}", v, font(12, True, INK if white else GOLD), al("center"), WHITE if white else CALC, nf); camp[f"C{r}"].border = under
    positive(camp, f"C{q+1}:C{q+4}")
    put(camp, f"D{q+3}", "עוד לא יודעים? כותבים 1, ומתקנים אחרי הקמפיין הראשון.", font(10, color=MUTED))
    if sample:
        for r, row in enumerate([("לידים לעסק שלי", "העסק שלי", "הסתיים", 600, 24, 1, 2500, 0), ("קידום רילס", "העסק שלי", "פעיל", 400, 6, 0, 0, 0), ("טיפול היכרות", "קליניקה (דוגמה)", "פעיל", 1500, 40, 6, 4800, 1200), ("סדנת פתיחה", "סטודיו פילאטיס (דוגמה)", "פעיל", 800, 12, 2, 500, 0)], 6):
            for c, v in zip("BCDEFGHI", row): camp[f"{c}{r}"] = v

    # ---- how to
    put(start, "B2", "ניהול העסק שלי", font(24, True)); start.row_dimensions[2].height = 38
    put(start, "B3", "כל הכסף, הלקוחות והשעות במקום אחד. בלי ידע באקסל.", font(12, color=MUTED))
    steps = [("1", "פותחים את ״הגדרות״", "בוחרים סוג עסק, והקובץ מתאים את עצמו. עובדים גם במקום אחר? כותבים את המשכורת. חסר מספר? משאירים ריק."),
             ("2", "מוסיפים לקוחות", "בגיליון ״לקוחות״ כותבים שם ומחיר חודשי. עמודת ״חידוש״ מזכירה מתי ההסכם נגמר."),
             ("3", "רושמים כשזה קורה", "העסק: תשלום ב״הכנסות״, קנייה ב״הוצאות״, זמן ב״שעות״. הכסף האישי: בגיליון ״הבית״. שורה אחת בכל פעם."),
             ("4", "פעם בחודש, חצי שעה", "ב״לוח בקרה״ בוחרים את החודש, ורואים מה נשאר, מי עוד לא שילם ומה הצעד הבא."),
             ("5", "לפני החלטה על כסף", "״כמה באמת שלי״: מה להפריש מכל תשלום ולמה. ״רווח ותמחור״: אם המחיר מספיק. ״קמפיינים״: אם הפרסום מחזיר את עצמו.")]
    for i, (n, t, x) in enumerate(steps):
        r = 5 + i * 2; start.row_dimensions[r].height = 26; start.row_dimensions[r + 1].height = 30
        put(start, f"B{r}", n, font(16, True, GOLD), al("center")); put(start, f"C{r}", t, font(14, True)); put(start, f"C{r+1}", x, font(11, color=MUTED), al(v="top", wrap=True))
    put(start, "C16", "משבצת לבנה: כאן כותבים", bg=WHITE); put(start, "C17", "משבצת כהה יותר: מתמלאת לבד, לא נוגעים", bg=CALC)
    if sample:
        put(start, "C19", "כל מה שכתוב כאן עכשיו הוא דוגמה. הלקוחות והמספרים מומצאים, כדי להראות איך זה נראה כשזה מלא.", font(11, True, GOLD), al(wrap=True)); start.row_dimensions[19].height = 32
    put(start, "C21", "מספרי הפנסיה וקרן ההשתלמות עוד מחכים לאימות מול מקור רשמי ורואה חשבון.", font(10, True, GOLD), al(wrap=True))
    put(start, "C20", "עובד באקסל ובגוגל שיטס. מידע כללי וכלי עזר בלבד, לא תחליף לרואה חשבון. הנתונים נשארים אצלך בקובץ.", font(10, color=MUTED), al(wrap=True)); start.row_dimensions[20].height = 30

    if sample:
        bakery, pilates, clinic = "מאפייה (דוגמה)", "סטודיו פילאטיס (דוגמה)", "קליניקה (דוגמה)"
        for r, (n, p, e) in enumerate([(bakery, 3000, dt.date(2027, 1, 1)), (pilates, 1800, dt.date(2027, 4, 1)), (clinic, 2500, dt.date(2027, 2, 1))], 6):
            cl[f"B{r}"], cl[f"C{r}"], cl[f"D{r}"] = n, p, e
        D = lambda m, day: dt.date(2026, m, day)
        rows = []
        for m in (10, 11, 12):
            rows += [(D(m, 3), bakery, "ניהול סושיאל", 3000, "שולם"), (D(m, 5), pilates, "ניהול סושיאל", 1800, "שולם")]
            if m > 10: rows.append((D(m, 15), clinic, "סושיאל וקמפיין", 2500, "שולם" if m == 11 else "עוד לא"))
        for r, row in enumerate(rows, 6):
            for c, v in zip("BCDEF", row): inc[f"{c}{r}"] = v
        rows = []
        for m in (10, 11, 12):
            if m == 11: rows.append((D(m, 6), CATS[2], "קמפיין לידים לעסק שלי", 600, None))
            if m == 12: rows.append((D(m, 6), CATS[2], "קידום רילס", 400, None))
            rows += [(D(m, 2), CATS[0], "תוכנת עיצוב ותזמון", 120, None), (D(m, 8), CATS[1], "עריכת סרטונים", 600, bakery),
                     (D(m, 10), CATS[5], "טלפון", 80, None), (D(m, 20), CATS[6], "תשלום חודשי", 250, None)]
        for r, row in enumerate(rows, 6):
            for c, v in zip("BCDEF", row): exp[f"{c}{r}"] = v
        rows = []
        for m in (10, 11, 12):
            for w, day in enumerate((4, 11, 18, 24)):
                rows += [(D(m, day), bakery, 7.5, "צילום, עריכה והודעות"), (D(m, day), pilates, 3, "תוכן ופרסום")]
                if m > 10: rows.append((D(m, day), clinic, 5, "תוכן וקמפיין"))
                rows.append((D(m, day), None, 2, "עבודה על העסק עצמו"))
        for r, row in enumerate(rows, 6):
            for c, v in zip("BCDE", row): hrs[f"{c}{r}"] = v
        rows = []
        for m in (10, 11, 12):
            rows += [(D(m, 1), "יצא", "שכר דירה", "החלק שלי בדירה", 2200), (D(m, 7), "יצא", "אוכל וסופר", "כל החודש", 1300), (D(m, 9), "נכנס", "משכורת מעבודה", "עבודה חלקית, נטו", 3800),
                     (D(m, 10), "יצא", "חשבונות", "חשמל, מים, טלפון", 350), (D(m, 12), "יצא", "תחבורה", None, 300), (D(m, 20), "יצא", "בילויים", None, 500)]
        for r, row in enumerate(rows, 6):
            for c, v in zip("BCDEF", row): home[f"{c}{r}"] = v
    for ws in wb:
        if ws is d or ws is calc: continue
        ws.page_setup.paperSize = 9; ws.page_setup.fitToWidth = 1; ws.page_setup.fitToHeight = 1 if ws in (my, chk, camp, st, tx, start) else 0
        ws.page_setup.orientation = "portrait" if ws is start else "landscape"; ws.sheet_properties.pageSetUpPr.fitToPage = True
    wb.active = 1 if sample else 0
    wb.save(path)

out = sys.argv[1]
build(f"{out}/si-business-example.xlsx", True)
build(f"{out}/si-business.xlsx", False)

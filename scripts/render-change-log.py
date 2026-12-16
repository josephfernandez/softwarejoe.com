"""Generate the contractor workbook with XlsxWriter 3.3.6."""
from datetime import datetime
from pathlib import Path
import xlsxwriter

book = xlsxwriter.Workbook(Path(__file__).resolve().parents[1] / 'public/change-order-log.xlsx')
book.set_properties({'title': 'Contractor change order log', 'author': 'Software Joe',
                     'created': datetime(2026, 12, 15)})
ink, green, mint, cream, gold = '#113A33', '#116650', '#E1F4EB', '#FFF6D9', '#FFDB78'
usd = '"$"#,##0.00;[Red]("$"#,##0.00);"$"0.00'


def style(bg, fg=ink, size=11, align='left', bold=False, **more):
    return book.add_format(dict(font_name='Calibri', font_size=size, bg_color=bg, font_color=fg,
                                align=align, valign='vcenter', bold=bold, **more))


hero = style(ink, 'white', 21, bold=True, indent=1)
logo = style(ink, gold, 13, 'center', True)
tip = style(mint, indent=1)
key = style(ink, 'white', 10, 'center', True)
field = style(cream, align='center', num_format='@')
price = style(cream, size=12, bold=True, align='center', num_format=usd)
head = style(green, 'white', 11, 'center', True)
amount = style(mint, size=17, align='center', bold=True, num_format=usd)
note = style('#F1F5F2', indent=1)
invalid = style('#FFD6CE', '#942D20', bold=True, align='center')
cells = [style(cream, align='left' if i in (1, 8) else 'center', indent=int(i in (1, 8)),
               num_format=num, bottom=1, bottom_color='#FFFFFF', shrink=True)
         for i, num in enumerate(['@', '@', '@', '0.00', usd, usd, usd, usd, '@'])]
net = style(mint, align='center', bold=True, num_format=usd, bottom=1, bottom_color='#FFFFFF', shrink=True)
states = ['Approved', 'Pending', 'Declined']
sheets = [
    ('Your job', '', None, None, []),
    ('Two requests', '1042  /  v2', 3200, 500, [
        ('CO-01', 'Add shelves, remove delivery', 'Approved', 3, 80, 120, 60, 300, 'Alex · email 12/10'),
        ('CO-02', 'Extra finish', 'Pending', 0, 0, 90, 0, 90, 'Waiting for reply')]),
    ('Job 1842', '1842  /  v3', 900, 0, [
        ('CO-01', 'One extra shelf', 'Pending', 0, 0, 120, 0, 120, 'Check version 4')])
]
for name, job, base, paid, rows in sheets:
    ws = book.add_worksheet(name)
    ws.set_tab_color(green if not rows else gold)
    ws.hide_gridlines(2)
    ws.set_landscape()
    ws.set_paper(1)
    ws.fit_to_pages(1, 1)
    ws.center_horizontally()
    ws.set_margins(.24, .24, .35, .35)
    ws.print_area('A1:I29')
    ws.freeze_panes(9, 2)
    ws.set_zoom(85)
    for col, width in enumerate([12, 31, 15, 10, 14, 15, 14, 16, 24]):
        ws.set_column(col, col, width)
    ws.set_default_row(23)
    ws.set_row(0, 42)
    ws.set_row(1, 28)
    ws.set_row(2, 7)
    ws.set_row(4, 8)
    ws.set_row(6, 34)
    ws.set_row(7, 8)
    ws.set_row(25, 8)
    title = 'Change order log' + ('    /    Example  ·  ' + name if rows else '    /    Your job')
    ws.merge_range('A1:G1', title, hero)
    ws.merge_range('H1:I1', 'Software Joe', logo)
    ws.merge_range('A2:I2', ('Try changing Pending to Approved. Watch the approved total and balance. Use the first tab for your own work.'
                            if rows else 'Use one copy per job. Fill the yellow cells. Enter the original estimate before changes and record each change once. See the next tabs for examples.'), tip)
    ws.write('A4', 'Job / ver.', key)
    ws.write('B4', job, field)
    ws.merge_range('C4:D4', 'Original estimate', key)
    ws.write('E4', base, price)
    ws.merge_range('F4:G4', 'Paid to date', key)
    ws.write('H4', paid, price)
    ws.write('I4', 'USD   /   Before tax', key)
    for span, label in zip(['A6:B6','C6:E6','F6:G6','H6:I6'],
                           ['Approved total','Pending changes','If all pending approved','Approved less paid']):
        ws.merge_range(span, label, head)
    approved = (base or 0) + sum(row[7] for row in rows if row[2]=='Approved')
    pending = sum(row[7] for row in rows if row[2]=='Pending')
    for span, formula, cached in [
        ('A7:B7', 'E4+SUMIF(C10:C25,"Approved",H10:H25)', approved),
        ('C7:E7', 'SUMIF(C10:C25,"Pending",H10:H25)', pending),
        ('F7:G7', 'A7+C7', approved+pending),
        ('H7:I7', 'A7-H4', approved-(paid or 0))]:
        ws.merge_range(span, '', amount)
        check = 'OR(COUNTIF(H10:H25,"Check*")>0,COUNTIF(H10:H25,"Duplicate")>0,NOT(ISNUMBER(E4)),E4<0,AND(H4<>"",NOT(ISNUMBER(H4))),H4<0,E4+SUMIF(C10:C25,"Approved",H10:H25)<0,E4+SUMIF(C10:C25,"Approved",H10:H25)+SUMIF(C10:C25,"Pending",H10:H25)<0)'
        ws.write_formula(span[:2], f'=IFERROR(IF(ISBLANK(E4),"Enter estimate",IF({check},"Check inputs",ROUND({formula},2))),"Check inputs")', amount, cached if rows else 'Enter estimate')
    ws.write_row('A9', ['ID','Work added or removed','Decision','Hours','Rate / hr','Materials','Credit','Net change','Review note / date'], key)
    for n in range(10, 26):
        item = rows[n-10] if n-10 < len(rows) else [None]*9
        for idx, value in enumerate(item):
            if idx != 7:
                ws.write(n-1, idx, value, cells[idx])
        duplicate = f'SUMPRODUCT(--(TRIM($A$10:$A$25&"")=TRIM(A{n}&"")))>1'
        checks = [f'LEN(TRIM(A{n}))=0', f'LEN(TRIM(B{n}))=0',
                  f'AND(C{n}<>"Approved",C{n}<>"Pending",C{n}<>"Declined")',
                  f'COUNT(D{n}:G{n})<>COUNTA(D{n}:G{n})', f'COUNT(D{n}:G{n})=0',
                  f'MIN(D{n}:G{n})<0', f'AND(D{n}>0,E{n}="")', f'AND(E{n}>0,D{n}="")']
        cost = f'ROUND(ROUND(D{n}*E{n},2)+ROUND(F{n},2)-ROUND(G{n},2),2)'
        formula = (f'=IFERROR(IF(COUNTA(A{n}:G{n},I{n})=0,"",IF(OR({",".join(checks)}),"Check row",'
                   f'IF({duplicate},"Duplicate",{cost}))),"Check row")')
        ws.write_formula('H'+str(n), formula, net, item[7] if item[7] is not None else '')
    ws.data_validation('C10:C25', {'validate':'list','source':states})
    for block in ['E4','H4','D10:G25']:
        ws.data_validation(block, {'validate':'decimal','criteria':'>=','value':0,
                                   'error_message':'Enter zero or a positive number. Put deductions in Credit.'})
    ws.conditional_format('H10:H25', {'type':'formula','criteria':'=OR(H10="Check row",H10="Duplicate")','format':invalid})
    ws.conditional_format('C10:C25', {'type':'text','criteria':'containing','value':'Approved','format':style('#CBF1DE')})
    ws.merge_range('A27:I27', 'Use a unique ID and describe the change. Net change = hours × rate + materials − credit. Enter credits as positive amounts.', note)
    ws.merge_range('A28:I28', 'Choose Approved, Pending or Declined. Only approved rows change the balance. A balance in parentheses is a credit. Record decisions separately.', note)
    ws.merge_range('A29:I29', 'Planning worksheet   /   Excludes tax, permits and separate markups.    •    softwarejoe.com/blog/change-order-template/', note)
book.close()

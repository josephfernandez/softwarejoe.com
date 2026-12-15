"""Run from the repository root with XlsxWriter 3.3.6."""
from datetime import datetime
from xlsxwriter import Workbook

book = Workbook('public/three-way-match.xlsx')
book.set_properties({'title':'Three-way invoice match', 'author':'Software Joe', 'created':datetime(2026,12,14)})
ws = book.add_worksheet('Invoice match')
ws.hide_gridlines(2)
ws.set_landscape()
ws.fit_to_pages(1,1)
ws.freeze_panes(4,1)
ws.set_column('A:A',33)
ws.set_column('B:E',23)
ws.set_default_row(24)

ink, dark, mint, sand = '#163C33','#0B5743','#D9F4E6','#FFF1C6'
def style(bg,fg=ink,**props):
    return book.add_format(dict(bg_color=bg,font_color=fg,font_size=11,
        font_name='Calibri',valign='vcenter',**props))
title = style(ink,'white',bold=True,indent=1)
tip = style('#EDF6F2',text_wrap=True,indent=1)
label = style('#F3F6F5',indent=1)
head = style(dark,'white',bold=True,align='center')
money = '"$"#,##0.00;[Red]("$"#,##0.00);"$"0.00'
def number(bg,usd=False):
    return style(bg,bold=True,num_format=money if usd else '#,##0',align='center')
count,price = number(sand),number(sand,True)
units,cost = number(mint),number(mint,True)
result = style(mint,bold=True,align='center',text_wrap=True)

ws.merge_range('A1:E1','SOFTWARE JOE     /     Three-way matching in accounts payable',title)
ws.merge_range('A2:E2','One purchase order line per column. Edit yellow cells. The examples are independent. Use whole units and US dollars before tax and freight.',tip)
ws.set_row(1,36)
ws.merge_range('A3:E3','Include all accepted deliveries to date. Count units on earlier invoices for this line only. Exclude the current bill.',tip)
ws.write_row('A4',['Record','Your line','Billed twice','Final bill','Same total'],head)
for i,text in enumerate(['Units ordered','Units received to date','Units billed earlier','Units on this bill','Order price per unit','Bill price per unit','Available for this bill','Units covered by receipts¹','Extra units billed','Charge for extra units','Price difference¹','Review'],5):
    ws.write('A'+str(i),text,label)
ws.set_row(15,39)
for col,values in zip('BCDE',[
    [14,14,2,14,18,18,12,12,2,36,0,'Check quantity'],
    [14,14,2,14,18,18,12,12,2,36,0,'Check quantity'],
    [14,14,2,12,18,18,12,12,0,0,0,'Line matches'],
    [14,14,2,16,18,13.5,12,12,4,54,-54,'Check quantity and price']]):
    for row,value in enumerate(values[:6],5):
        addr=col+str(row)
        ws.write_number(addr,value,price if row>=9 else count)
        ws.data_validation(addr,{'validate':'custom','value':f'=AND(ISNUMBER({addr}),{addr}>={int(row in (5,8))},{addr}<100000,ROUND({addr},{2 if row>=9 else 0})={addr})',
            'error_title':'Check the entry','error_message':'Use up to five digits. Enter whole units or a USD price in cents or dollars.'})
    c=col
    valid=','.join(f'{c}{i}=ROUND({c}{i},{2 if i>=9 else 0})' for i in range(5,11))
    check=(f'IFERROR(IF(OR(COUNT({c}5:{c}10)<>6,MIN({c}5:{c}10)<0,MAX({c}5:{c}10)>=100000,{c}5<1,{c}8<1,NOT(AND({valid}))),"Check entries",'
           f'IF({c}6>{c}5,"Check delivery",IF({c}7>{c}6,"Check earlier bills",{c}6-{c}7))),"Check entries")')
    formulas=[check, f'MIN({c}8,{c}11)', f'{c}8-{c}12', f'ROUND({c}13*{c}10,2)',f'ROUND({c}12*({c}10-{c}9),2)',
        f'IF({c}13>0,IF({c}15<>0,"Check quantity and price","Check quantity"),IF({c}15<>0,"Check price","Line matches"))']
    for row,formula in enumerate(formulas,11):
        if row>11:
            fallback=f'{c}11' if row==16 else '""'
            formula=f'IF(ISNUMBER({c}11),{formula},{fallback})'
        ws.write_formula(f'{c}{row}','='+formula,result if row==16 else cost if row>=14 else units,values[row-5])
for row,note in enumerate([
    '¹ Covered units are the smaller of this bill and receipts left after earlier bills. The price difference applies only to covered units. Parentheses mean a lower price.',
    'Same total example — 16 × $13.50 and 12 × $18 both equal $216. The $54 extra charge offsets a $54 price decrease. Review both differences.',
    'This check excludes credits, returns, taxes, freight and tolerances. A matching line still needs your usual review and approval.',
    'softwarejoe.com/invoice-automation/     •     Try another example in the browser.'],17):
    ws.merge_range(f'A{row}:E{row}',note,tip)
    ws.set_row(row-1,36)
book.close()

"""Build the example offer comparison. Run from the repository root with XlsxWriter 3.3.6."""
from datetime import datetime
from xlsxwriter import Workbook

book = Workbook('public/ebay-profit-calculator.xlsx', {'constant_memory': True})
book.set_properties({'title':'US eBay profit calculator', 'author':'Software Joe', 'created':datetime(2026,12,14)})
ws = book.add_worksheet('Offers')
ink,green,mint,cream = '#123E34','#105442','#D7F3E4','#FFF0C6'
money = '"$"#,##0.00;[Red]("$"#,##0.00);"$"0.00'
def style(bg='white',fg=ink,size=11,bold=False,**props):
    return book.add_format(dict(bg_color=bg,font_color=fg,font_size=size,bold=bold,
        font_name='Calibri',valign='vcenter',**props))
title = style(ink,'white',18,True,indent=1)
subtitle = style(mint,ink,12,True,indent=1)
hint = style('#EEF6F1',text_wrap=True,indent=1)
header = style(green,'white',11,True,align='center',text_wrap=True)
locked = lambda pattern:style(mint,bold=True,num_format=pattern,align='center')
editable = style(cream,bold=True,num_format='0.00%',align='center')
name = style(cream,indent=1,bottom=1,bottom_color='white')
entry = style(cream,num_format=money,bottom=1,bottom_color='white')
result = lambda fmt,bg:style(bg,num_format=fmt,bottom=1,bottom_color='white')
cash = result(money,'#EEF5F1')
ratio = result('0.00%',mint)
profit = result(money,mint)
status = style('#EEF5F1',align='center',bold=True,bottom=1,bottom_color='white')
bad = book.add_format({'bg_color':'#FFE1D4','font_color':'#812B15'})
ws.set_landscape()
ws.fit_to_pages(1,0)
ws.repeat_rows(0,7)
ws.freeze_panes(8,1)
ws.set_tab_color(green)
ws.set_zoom(85)
ws.hide_gridlines(2)
ws.set_footer('&LSoftware Joe   /   US estimates&R&P of &N')
for i,w in enumerate([18,13,14,12,12,12,13,13,13,12,15,19]):
    ws.set_column(i,i,w)
for n,h in enumerate([36,26,24,25,23,27,28,36]):
    ws.set_row(n,h)
ws.merge_range('A1:L1','eBay profit calculator    /    US sales in dollars',title)
ws.merge_range('A2:L2','No Store or Starter · Standard category',subtitle)
ws.merge_range('A3:L3','Edit gold cells. Give each offer its own row. Fill B through F with dollar amounts, including 0 for any cost you do not have. Delete unused samples.',hint)
ws.merge_range('A4:L4','One plan and category for the whole sheet. Tax, ad rate and target apply to all rows. Enter percentages with a % sign. See Notes for fee assumptions.',hint)
for j,label in enumerate(['Initial fee','Threshold','Above threshold','Assumed tax','General ad rate','Target margin']):
    ws.merge_range(4,j*2,4,j*2+1,label,header)
for j,value in enumerate([0.136,7500,0.0235,0.08,0,0.30]):
    ws.merge_range(5,j*2,5,j*2+1,value,editable if j>=3 else locked(money if j==1 else '0.00%'))
ws.merge_range('A7:L7','Postage limit is the most you can spend on a label and still hit your target. A negative limit means even free postage falls short.',hint)
ws.write_row('A8',['Listing','Item price','Shipping collected','Postage paid','Item cost','Other costs','Tax','eBay fees','Profit','Margin','Postage limit','Target check'],header)
ws.autofilter('A8:L108')
for cell,limit in [('G6',0.25),('I6',0.9999),('K6',0.9999)]:
    ws.data_validation(cell,dict(validate='decimal',criteria='between',minimum=0,maximum=limit,error_message='Enter a percentage in range, including the % sign.'))
ws.data_validation('B9:F108',dict(validate='decimal',criteria='between',minimum=0,maximum=99999.99,error_message='Use a positive price and nonnegative costs.'))
ws.conditional_format('L9:L108',dict(type='formula',criteria='=AND(L9<>"",L9<>"Meets target")',format=bad))
samples=[
 ['Offer A',50,0,6,20,0,4,7.74,16.26,1626/5000,7.26,'Meets target'],
 ['Offer B',46,5,8,20,0,4.08,7.89,15.11,1511/5100,7.81,'Below target'],
 ['Offer C',49,2,6,20,0,4.08,7.89,17.11,1711/5100,7.81,'Meets target']]
settings='AND(COUNT($G$6,$I$6,$K$6)=3,MIN($G$6,$I$6,$K$6)>=0,$G$6<=0.25,MAX($I$6,$K$6)<=0.9999,'+','.join(f'${x}$6=ROUND(${x}$6,4)' for x in 'GIK')+')'
for r in range(9,109):
    sample=samples[r-9] if r<=11 else [None]*6+['']*6
    ws.set_row(r-1,22)
    ws.write(r-1,0,sample[0],name)
    ws.write_row(r-1,1,sample[1:6],entry)
    inputs=f'B{r}:F{r}'
    valid=f'AND(COUNT({inputs})=5,B{r}>0,MIN({inputs})>=0,MAX({inputs})<=99999.99,'+','.join(f'{x}{r}=ROUND({x}{r},2)' for x in 'BCDEF')+')'
    sales=f'ROUND((B{r}+C{r})*100,0)'
    total=f'({sales}+ROUND(G{r}*100,0))'
    tier='ROUND($C$6*100,0)'
    fee=f'ROUND((MIN({total},{tier})*ROUND($A$6*10000,0)+MAX(0,{total}-{tier})*ROUND($E$6*10000,0))/10000,0)'
    ads=f'ROUND({total}*ROUND($I$6*10000,0)/10000,0)'
    required=f'ROUNDUP({sales}*ROUND($K$6*10000,0)/10000,0)'
    def calc(column,expression,fmt=cash):
        ws.write_formula(r-1,column,'='+expression,fmt,sample[column])
    def checked(expression):
        return f'IF(ISNUMBER(G{r}),{expression},"")'
    calc(6,f'IFERROR(IF(COUNTA(A{r}:F{r})=0,"",IF(NOT({settings}),"Settings",IF({valid},ROUND({sales}*ROUND($G$6*10000,0)/10000,0)/100,"Check row"))),"Check row")')
    calc(7,checked(f'({fee}+{ads}+IF({total}<=1000,30,40))/100'))
    calc(8,checked(f'ROUND(B{r}+C{r}-SUM(D{r}:F{r})-H{r},2)'),profit)
    calc(9,checked(f'ROUND(I{r}*100,0)/{sales}'),ratio)
    calc(10,checked(f'(ROUND((I{r}+D{r})*100,0)-{required})/100'))
    calc(11,f'IF(ISNUMBER(G{r}),IF(D{r}<=K{r},"Meets target","Below target"),G{r})',status)

notes=book.add_worksheet('Notes')
notes.hide_gridlines(2)
notes.set_column('A:A',100)
notes.set_row(0,36)
notes.write('A1','How to compare offers',title)
for row,text in enumerate([
    'One row represents one physical item in a separate US domestic order. The 100 rows are alternatives or individual sales. Avoid adding alternative offers together.',
    'If a cost is unknown, leave it blank. Check row means a value in B through F is missing or invalid. Use up to two decimal places. A zero tells the sheet the amount is known.',
    'Tax applies to item price plus shipping collected. The buyer pays the tax. Only the item and shipping collected count as your sales.',
    'Fees include the percentage charge on the buyer total, plus $0.30 for totals through $10 or $0.40 above $10. The lower rate on the excess starts above the threshold.',
    'Use a general ad rate only for attributed orders. The percentage fee and ad charge each round to the nearest cent. Put any fixed extra expenses in Other costs.',
    'Profit subtracts fees, item cost, postage and other costs from sales. Margin divides that profit by sales. The target check uses cents before the displayed margin rounds.',
    'Postage limit subtracts the minimum profit you need from the amount left before postage. The minimum profit rounds up to the next whole cent when needed.',
    'The category and plan at the top apply to every row. Download a separate sheet from the calculator for another schedule. Always check the rates for your specific listing.',
    'US fee schedule checked December 14, 2026. Assumes one ordinary shipping option and a seller in good standing. Excludes special shipping rules, international sales, discounts and refunds.',
    'Calculator and rate sources at softwarejoe.com/ebay-fee-calculator/#rates'
],1):
    notes.set_row(row,48)
    notes.write(row,0,text,hint if row%2 else style(text_wrap=True,indent=1))
book.close()

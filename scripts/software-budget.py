"""Run from the site root with Python and XlsxWriter 3.3.6. Keep the input map in sync with software-budget.mjs."""
from datetime import datetime
from xlsxwriter import Workbook

book = Workbook('public/software-budget.xlsx')
book.set_properties({'title':'Software development budget', 'author':'Software Joe', 'created':datetime(2026,12,14)})
green='#103D33'
ink='#183E35'
mint='#D8F4E6'
pale='#F3F7F5'
usd='"$"#,##0.00;[Red]("$"#,##0.00);"$"0.00'
def style(bg='white', color=ink, size=11, bold=False, **opts):
    return book.add_format(dict(font_name='Calibri',font_size=size,font_color=color,bold=bold,
        bg_color=bg,valign='vcenter',**opts))
title=style(green,'white',17,True,indent=1)
sub=style(pale,indent=1,text_wrap=True)
head=style(green,'white',11,True,align='center')
key=style(pale,bold=True,indent=1)
amount=style(pale,num_format=usd)
big=style(mint,size=12,bold=True,num_format=usd)
edit=style('#FFF1CC',green,12,True,num_format=usd)
hours=style('#FFF1CC',green,12,True,num_format='#,##0')
link=style('white','#086653',11,True,underline=1,indent=1)
alert=book.add_format({'bg_color':'#FBE0CE','font_color':'#752A12'})
budget=book.add_worksheet('Budget')
log=book.add_worksheet('Invoices')
for ws in [budget,log]:
    ws.hide_gridlines(2)
    ws.set_margins(.3,.3,.45,.45)
    ws.set_paper(1)
    ws.set_default_row(23)
    ws.set_footer('&LSoftware Joe  /  softwarejoe.com&R&P of &N')
    ws.set_row(0,36)
    ws.set_row(1,31)
    ws.freeze_panes(4,1)
    ws.set_tab_color(green if ws==budget else '#EAB257')
for i,width in enumerate([29,23,23,23]):
    budget.set_column(i,i,width)
budget.fit_to_pages(1,1)
budget.print_area('A1:D28')
budget.merge_range('A1:D1','Software budget   /   Year one',title)
budget.merge_range('A2:D2','Edit the six gold cells in USD. Keep a copy of this estimate before logging bills on Invoices. The opening values are examples unless you entered your own.',sub)
budget.set_row(2,8)
budget.write('A4','Assumptions',head)
budget.write('B4','Your estimate',head)
budget.merge_range('C4:D4','What to include',head)
for i,(name,val,note) in enumerate([
    ('Core hours',48,'Planning, design and development'),
    ('Integration hours',12,'Connections to other systems'),
    ('Test and handoff hours',12,'Testing, training and documentation'),
    ('Hourly rate',125,'For a fixed bid, set this to zero.'),
    ('Other setup',0,'Fixed bid or other one-time charges'),
    ('Monthly costs',125,'Hosting, licenses and support per month')
],5):
    budget.write('A%d'%i,name,key)
    budget.write('B%d'%i,val,hours if i<8 else edit)
    budget.merge_range('C%d:D%d'%(i,i),note,sub)
    budget.data_validation('B%d'%i,dict(validate='integer' if i<8 else 'decimal',criteria='between',minimum=0,
                           maximum=[100000,100000,100000,100000,10000000,1000000][i-5]))
budget.set_row(10,8)
budget.write_row('A12',['Cost category','Budget','Billed','Remaining'],head)
categories=['Core build','Integration','Test and handoff','Other setup','Running costs']
for row,(cat,calc,value) in enumerate(zip(categories,['B5*B8','B6*B8','B7*B8','B9','B10*12'],[6000,1500,1500,0,1500]),13):
    budget.write('A%d'%row,cat,key)
    budget.write_formula('B%d'%row,'=ROUND('+calc+',2)',amount,value)
    budget.write_formula('C%d'%row,f'=ROUND(SUMIF(Invoices!$C$5:$C$204,A{row},Invoices!$D$5:$D$204),2)',amount,0)
    budget.write_formula('D%d'%row,f'=ROUND(B{row}-C{row},2)',amount,value)
budget.write('A18','Year one',key)
for col,value in zip('BCD',[10500,0,10500]):
    budget.write_formula(col+'18',f'=ROUND(SUM({col}13:{col}17),2)',big,value)
budget.conditional_format('D13:D18',dict(type='cell',criteria='<',value=0,format=alert))
budget.set_row(18,28)
budget.merge_range('A19:D19','',sub)
ok='Billed includes logged invoices only. Parentheses in Remaining show an overrun.'
warn='Check highlighted invoice rows. Missing or invalid entries can distort totals.'
budget.write_formula('A19','=IF(COUNTIF(Invoices!E5:E204,"Check")>0,"'+warn+'","'+ok+'")',sub,ok)
budget.write_row('A20',['GSA comparison','Hourly ceiling','Year one','Above / (below)'],head)
for row,(name,cents) in enumerate([('25th percentile',10506),('Median',12597),('75th percentile',15263)],21):
    cost=(72*cents+150000)/100
    budget.write('A%d'%row,name,key)
    budget.write('B%d'%row,cents/100,amount)
    budget.write_formula('C%d'%row,f'=ROUND(SUM(B5:B7)*B{row}+B9+B10*12,2)',amount,cost)
    budget.write_formula('D%d'%row,f'=ROUND(C{row}-$B$18,2)',amount,round(cost-10500,2))
for row,note in [(24,'The last column compares each scenario with your budget. Skip this section for fixed bids.'),
 (25,'These hourly ceilings come from 222 federal listings on December 13, 2026. They are contract limits. Your supplier may quote a different rate.'),
 (26,'Record only first-year charges. Split mixed invoices by category and enter each amount once.')]:
    budget.merge_range(f'A{row}:D{row}',note,sub)
    budget.set_row(row-1,31)
for row,href,label in [(27,'internal:Invoices!A1','Open the invoice log'),(28,'https://softwarejoe.com/blog/how-much-does-custom-software-cost/#developer-rates','Software Joe   /   See the rate data, assumptions and calculator')]:
    budget.merge_range(f'A{row}:D{row}','',link)
    budget.write_url(f'A{row}',href,link,label)
log.fit_to_pages(1,0)
log.repeat_rows(0,3)
for i,width in enumerate([17,29,23,21,12]):
    log.set_column(i,i,width)
log.merge_range('A1:E1','Invoices   /   Year one',title)
log.merge_range('A2:E2','Pick a category and enter the amount in USD. Date and reference are optional. Enter credits as negative amounts. Use one row for each part of a split bill.',sub)
log.write_url('A3','internal:Budget!A12',link,'Back to budget')
log.merge_range('B3:E3','Up to 200 entries. Review rows marked Check before using totals.',sub)
log.write_row('A4',['Date','Reference','Category','Amount','Review'],head)
date=style(pale,num_format='yyyy-mm-dd')
mark=style(pale,align='center')
for row in range(5,205):
    log.write_blank('A%d'%row,None,date)
    for col,fmt in zip('BCD',[sub,sub,amount]):
        log.write_blank(col+str(row),None,fmt)
    valid='+'.join(f'(C{row}=Budget!$A${idx})' for idx in range(13,18))
    log.write_formula('E%d'%row,f'=IF(COUNTA(A{row}:D{row})=0,"",IF(AND(ISNUMBER(D{row}),({valid})=1),"OK","Check"))',mark,'')
log.data_validation('C5:C204',dict(validate='list',source=categories))
log.data_validation('D5:D204',dict(validate='decimal',criteria='between',minimum=-1e10,maximum=1e10))
log.conditional_format('A5:E204',dict(type='formula',criteria='=$E5="Check"',format=alert))
book.close()

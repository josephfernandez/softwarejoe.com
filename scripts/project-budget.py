"""Run from the project root with XlsxWriter 3.3.6. Generate the blank master."""
from datetime import datetime
from xlsxwriter import Workbook

book = Workbook('public/project-budget.xlsx')
book.set_properties({'title':'Project budget template', 'author':'Software Joe', 'created':datetime(2026,12,14)})
ws = book.add_worksheet('Project budget')
green,ink,cream,mint='#103D33','#173C31','#FFF1CC','#D7F3E4'
money='"$"#,##0.00;[Red]("$"#,##0.00);"$"0.00'
def fmt(bg='#FFFFFF',color=ink,size=11,bold=False,**opts):
    return book.add_format(dict(bg_color=bg,font_color=color,font_size=size,bold=bold,
        font_name='Calibri',valign='vcenter',**opts))
title=fmt(green,'white',18,True,indent=1)
head=fmt(green,'white',11,True,align='center')
hint=fmt('#F0F6F2',text_wrap=True,indent=1)
label=fmt(mint,bold=True,indent=1)
total=fmt(mint,bold=True,num_format=money)
edit=fmt(cream,num_format=money,bottom=1,bottom_color='#FFFFFF')
name=fmt(cream,bottom=1,bottom_color='#FFFFFF',indent=1)
formula=fmt('#EEF5F1',num_format=money,bottom=1,bottom_color='#FFFFFF')
over=book.add_format({'bg_color':'#FFD9CB','font_color':'#762715'})
ws.set_landscape()
ws.set_paper(1)
ws.set_tab_color(green)
ws.set_margins(.3,.3,.35,.4)
ws.set_footer('&LSoftware Joe   /   softwarejoe.com/project-budget-template/&R&P of &N')
ws.print_area('A1:G30')
ws.fit_to_pages(1,1)
ws.hide_gridlines(2)
ws.freeze_panes(5,1)
for i,w in enumerate([30,18,18,18,18,19,19]):ws.set_column(i,i,w)
ws.set_default_row(21)
ws.set_row(0,36)
ws.merge_range('A1:G1','Project budget   /   Plan and forecast',title)
ws.set_row(1,29)
ws.merge_range('A2:G2','Edit gold cells in USD. Use each cost once. When you pay a bill, reduce Still owed and increase Paid by the same amount.',hint)
ws.write('A3','Project name',label)
ws.merge_range('B3:G3','',name)
ws.write_row('A5',['Cost item','Budget','Paid','Still owed','Future work','Forecast','Budget left'],head)
for r in range(6,26):
    # Explicit styled cells allow the browser exporter to fill only these slots.
    ws.write_blank('A'+str(r),None,name)
    for c in 'BCDE':ws.write_blank(c+str(r),None,edit)
    ws.write_formula(f'F{r}',f'=ROUND(SUM(C{r}:E{r}),2)',formula,0)
    ws.write_formula(f'G{r}',f'=ROUND(B{r}-F{r},2)',formula,0)
ws.data_validation('B6:E25',dict(validate='decimal',criteria='between',minimum=0,maximum=9999999.99,
    error_title='Check this amount',error_message='Enter zero or a positive amount up to 9,999,999.99.'))
ws.write('A26','Total',label)
for c in 'BCDEFG':ws.write_formula(c+'26',f'=ROUND(SUM({c}6:{c}25),2)',total,0)
ws.conditional_format('G6:G26',dict(type='cell',criteria='<',value=0,format=over))
for r,note in enumerate([
    'Budget is your approved limit. Paid includes deposits. Still owed covers agreed work you have yet to pay for.',
    'Future work covers costs you expect but have not committed to. Move a cost from Future work to Still owed when you agree to it.',
    'Forecast = Paid + Still owed + Future work. Budget left = Budget − Forecast. Parentheses mean you expect to go over budget.'
],28):
    ws.set_row(r-1,23)
    ws.merge_range(f'A{r}:G{r}',note,hint)
book.close()

"""Build the downloadable template from the repository root with XlsxWriter 3.3.6."""
from datetime import datetime
from xlsxwriter import Workbook

book = Workbook('public/data-mapping-template.xlsx')
book.set_properties({'title':'Data mapping template', 'author':'Software Joe', 'created':datetime(2026,12,14)})
def fmt(bg, color='#123B32', bold=False, **opts):
    return book.add_format(dict(font_name='Calibri',font_size=11,valign='vcenter',text_wrap=True,
        bg_color=bg,font_color=color,bold=bold,**opts))
title=fmt('#123B32','#FFFFFF',True)
intro=fmt('#E4F3ED')
head=fmt('#066D55','#FFFFFF',True)
choice=fmt('#FFE392',bold=True)
tip=fmt('#F0F5F2')
good=fmt('#D8F3E2',bold=True)
warn=fmt('#FDE3D9','#892D18',True)
entry=fmt('#FFF6D8',num_format='@',bottom=1,bottom_color='#E8DDC2')
rows=[fmt(bg) for bg in ['#FFFFFF','#F0F5F2']]
link=fmt('#E4F3ED','#006A53',True,underline=1)

def sheet(name,caption,note,widths,columns,first,last):
    s=book.add_worksheet(name)
    s.hide_gridlines(2)
    s.set_landscape()
    s.fit_to_pages(1,1)
    s.set_margins(.25,.25,.45,.45)
    s.set_footer('&LSoftware Joe   /   Data mapping&R&P')
    s.set_tab_color('#0C7B58')
    for i,w in enumerate(widths):
        s.set_column(i,i,w)
    n=len(widths)-1
    s.merge_range(0,0,0,n,caption,title)
    s.set_row(0,31)
    s.merge_range(1,0,1,n,note,intro)
    s.set_row(1,36)
    s.write_row(first-1,0,columns,head)
    s.set_row(first-1,30)
    s.print_area(0,0,last-1,n)
    s.freeze_panes(first,1)
    return s

lab=sheet('Order test','01   /   Can you fix the packing list?',
    'Choose a rule in each yellow cell. Compare the last two columns with the warehouse instructions. Try to pass all three orders.',
    [12,13,14,10,11,15,14,14,13],
    ['Order ID','Billing ZIP','Shipping ZIP','Cases','Pack size','Mapped ZIP','Units to pick','Warehouse action','Check'],6,15)
lab.merge_range('A3:B3','Delivery ZIP',head)
lab.merge_range('C3:E3','Billing ZIP',choice)
lab.merge_range('A4:B4','Units to pick',head)
lab.merge_range('C4:E4','Cases',choice)
lab.merge_range('F3:I4','A blank pack size means the order must wait. A held order produces no pick list.',tip)
for row,values in [(3,['Billing ZIP','Shipping ZIP']),(4,['Cases','Cases × pack size'])]:
    lab.set_row(row-1,28)
    lab.data_validation('C'+str(row),{'validate':'list','source':values,'ignore_blank':False,'error_message':'Choose a rule from the list.'})
for i,(ref,bill,ship,count,pack) in enumerate([('0071','93001','93001',3,1),('0072','93001','02108',2,12),('0073','93001','02108',4,None)],7):
    style=rows[i%2]
    lab.set_row(i-1,27)
    lab.write_row(i-1,0,[ref,bill,ship,count,pack],style)
    lab.write_formula(f'F{i}',f'=IF($C$3="Shipping ZIP",C{i},IF($C$3="Billing ZIP",B{i},""))',style,bill)
    lab.write_formula(f'G{i}',f'=IF($C$4="Cases",D{i},IF(AND($C$4="Cases × pack size",ISNUMBER(E{i})),D{i}*E{i},""))',style,count)
    lab.write_formula(f'H{i}',f'=IF(OR(F{i}="",G{i}=""),"Hold","Pick")',style,'Pick')
    cond={7:'AND(F7="93001",G7=3,H7="Pick")',8:'AND(F8="02108",G8=24,H8="Pick")',9:'AND(H9="Hold",G9="")'}[i]
    lab.write_formula(f'I{i}',f'=IF(OR($C$3="",$C$4=""),"Choose",IF({cond},"Pass","Fix"))',style,'Pass' if i==7 else 'Fix')
for state,color in [('Pass',good),('Fix',warn)]:
    lab.conditional_format('I7:I9',{'type':'cell','criteria':'==','value':'"'+state+'"','format':color})
lab.merge_range('A11:I11','Warehouse instructions   /   Compare against the results above',head)
for row,line in enumerate(['0071   ·   Send 3 mugs to 93001. Both ZIP codes match and each case contains one mug.',
    '0072   ·   Send 24 mugs to 02108. The bill goes to headquarters in 93001.',
    '0073   ·   Hold for review. Ask the store how many mugs are in a case before releasing this order.'],12):
    lab.merge_range(f'A{row}:I{row}',line,rows[row%2])
    lab.set_row(row-1,26)
lab.merge_range('A15:I15','',link)
lab.write_url('A15','https://softwarejoe.com/blog/data-mapping/',link,'Read the guide and try the exercise online at Software Joe')
lab.set_row(14,24)
cols=['Source field','Target field','Type','Rule','If missing','Reviewer']
widths=[18,18,12,31,25,16]
example=sheet('Example map','02   /   Store order → warehouse pick list',
    'One product per order. A hold stops the entire order. The store records the pack size at the time of sale.',widths,cols,4,9)
for r,values in enumerate([
    ['Order ID','Reference','Text','Keep leading zeros, including 0072.','Stop and request the order ID.','Store'],
    ['Shipping ZIP','Delivery ZIP','Text','Keep the five digits, including 02108.','Stop and confirm the address.','Dispatch'],
    ['Cases and pack size','Units to pick','Integer','Multiply cases by units per case. Two cases of 12 make 24.','Hold until the store confirms both values.','Warehouse'],
    ['Billing ZIP','No target','Omit','Keep it in the store.','No action for the warehouse.','Store']],4):
    example.write_row(r,0,values,rows[r%2])
    example.set_row(r,62)
example.merge_range('A9:F9','Next, use Blank map to plan your fields and Checks to record the results of your test cases.',intro)
example.set_row(8,35)
for name,label,note,sizes,fields in [
    ('Blank map','03   /   Your field map','Fill one row per target or deliberate omission. Include the app name with the field. Write the rule and who handles an exception.',widths,cols),
    ('Checks','04   /   Test results','Use fictional examples. Include a normal case, two similar fields with different values and a missing value. Compare results before marking Pass.',
        [15,23,25,25,15,17],['Test ID','Input','Expected result','Actual result','Decision','Reviewer'])]:
    page=sheet(name,label,note,sizes,fields,4,18)
    for r in range(4,18):
        page.set_row(r,35)
        for c in range(6):
            page.write_blank(r,c,None,entry)
    page.autofilter('A4:F18')
    if name=='Checks':
        page.data_validation('E5:E18',{'validate':'list','source':['Pass','Fix','Review']})
book.close()

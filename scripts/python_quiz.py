"""Generate quiz traces from the fixed Python examples below. No input from the website."""
from pathlib import Path
import json
import sys

rows = []

def case(topic, title, rule, name, before, after, examples, reason):
    tests = []
    for value, expected in examples:
        # Only expressions written in this file run during development.
        def run(expr):
            try:
                return repr(eval(expr, {name: value}))
            except (IndexError, ValueError, KeyError, ZeroDivisionError) as error:
                return type(error).__name__
        got = run(before)
        assert run(after) == repr(expected), (title, value, expected)
        tests.append(dict(arg=repr(value), actual=got, expected=repr(expected)))
    assert len(tests) == 3
    assert sum(t['expected'] != t['actual'] for t in tests) == 1, title
    rows.append(dict(topic=topic, title=title, rule=rule, name=name, before=before,
                     after=after, tests=tests, reason=reason))

B = 'Boundaries'
L = 'Lists'
S = 'Text'
D = 'Data'

case(B, 'The last seat', 'A van holds eight people. Return True if the whole group fits.', 'people',
     'people < 8', 'people <= 8', [(7, True), (8, True), (9, False)],
     'The strict comparison rejects the last seat. Test the exact capacity as well as one seat on either side.')
case(L, 'The latest reading', 'Return the last reading in a nonempty list.', 'data',
     'data[1]', 'data[-1]', [([4, 8], 8), ([7, 7], 7), ([5, 2, 9], 9)],
     'Index 1 means the second reading. It looks right for two readings. Index -1 always starts at the end.')
case(S, 'The gap between words', 'Count words separated by any amount of whitespace.', 'text',
     "len(text.split(' '))", 'len(text.split())', [('hi  Joe', 2), ('one', 1), ('a b c', 3)],
     'An explicit space separator leaves an empty item between adjacent spaces. With no argument, split groups runs of whitespace.')
case(D, 'The second scan', 'Count distinct integer badge IDs, even when a badge is scanned twice.', 'ids',
     'len(ids)', 'len(set(ids))', [([4, 5], 2), ([], 0), ([6, 5, 6], 2)],
     'A list keeps every scan. A set holds each badge ID once. The repeated scan need not be next to the original.')
case(B, 'Packing boxes', 'Each box holds four mugs. Return the number of boxes needed, including partially filled ones.', 'mugs',
     'mugs // 4', '(mugs + 3) // 4', [(0, 0), (5, 2), (8, 2)],
     'Floor division counts only full groups. Adding three before dividing by four rounds a nonnegative count up, including a box for the fifth mug.')
case(L, 'A blank queue', 'Return the first job number, or None when the queue is empty.', 'jobs',
     'jobs[0]', 'jobs[0] if jobs else None', [([], None), ([0], 0), ([2, 5], 2)],
     'An empty list has no index 0. Check the list before indexing it. A job numbered zero is a valid first job.')
case(S, 'A file extension', 'Return the text after the last dot in a filename that contains an extension.', 'file',
     "file.split('.')[1]", "file.rsplit('.', 1)[1]", [('a.csv', 'csv'), ('a.b.csv', 'csv'), ('x.py', 'py')],
     'Splitting at every dot makes the second piece unreliable. Split once from the right to isolate the extension.')
case(D, 'Free delivery', 'Return the supplied price. Use 5 only when the price is None. Zero is a valid price.', 'price',
     'price or 5', '5 if price is None else price', [(0, 0), (None, 5), (8, 8)],
     'Both zero and None are falsy. Checking for None explicitly keeps a free delivery free.')
case(B, 'The last ticket', 'Return a list of ticket numbers from 1 through n, inclusive. A nonpositive n means no tickets.', 'n',
     'list(range(1, n))', 'list(range(1, n + 1))', [(0, []), (3, [1, 2, 3]), (-1, [])],
     'The stop value is excluded. A stop of n + 1 includes n. Both versions give an empty list for a nonpositive count.')
case(L, 'The rank list', 'Return the two highest scores in descending order. The input can be unsorted.', 'scores',
     'scores[:2]', 'sorted(scores, reverse=True)[:2]', [([9, 7], [9, 7]), ([6, 6, 3], [6, 6]), ([3, 8, 5], [8, 5])],
     'Slicing preserves input order. Sort high to low before selecting the first two. Tied scores are allowed.')
case(S, 'The status label', 'Match the word ready in any letter case, ignoring spaces at both ends.', 'label',
     "label.lower() == 'ready'", "label.strip().lower() == 'ready'", [('READY', True), (' Ready ', True), ('later', False)],
     'Lowercasing preserves spaces. Strip the outer whitespace before comparing. The spaces inside the quoted input are part of the label.')
case(D, 'Missing stock', 'Look up the quantity of tea. Return zero if tea is missing.', 'stock',
     "stock['tea']", "stock.get('tea', 0)", [({}, 0), ({'tea': 0}, 0), ({'tea': 2}, 2)],
     'Square brackets raise KeyError when a key is missing. The second argument to get supplies the fallback.')
case(B, 'The shift change', 'Return True during opening hours, from 9 inclusive until 17 exclusive. Hours are whole numbers.', 'hour',
     '9 <= hour <= 17', '9 <= hour < 17', [(8, False), (9, True), (17, False)],
     'Including both endpoints lets the first hour after closing slip through. Adjacent shifts can share a boundary without sharing an hour.')
case(L, 'Every other item', 'Return positions 1, 3, 5 and so on, counting the first item as position 1.', 'items',
     'items[1::2]', 'items[::2]', [([], []), ([4, 4], [4]), ([7, 9, 2], [7, 2])],
     'Python indexes start at zero. Starting at index 1 selects the second item. Equal neighbors can hide this mistake.')
case(S, 'Product codes', 'Return True only for codes that start with AB. Case matters.', 'code',
     "'AB' in code", "code.startswith('AB')", [('ZAB', False), ('AB9', True), ('XY', False)],
     'Membership accepts a match anywhere. A prefix test rejects a code with the right letters in the wrong place.')
case(D, 'The average wait', 'Return the average of the waits. Return None if there were no customers.', 'waits',
     'sum(waits) / len(waits)', 'sum(waits)/len(waits) if waits else None', [([0], 0.0), ([], None), ([1, 4], 2.5)],
     'An empty list makes the divisor zero. Keep “no observations” separate from an observed wait of zero.')
case(B, 'Back to midnight', 'Return the hour one hour later on a 24-hour clock. The input is 0 through 23.', 'hour',
     'hour + 1', '(hour + 1) % 24', [(23, 0), (0, 1), (12, 13)],
     'The next hour after 23 is 0. The remainder after division by 24 wraps 24 back to zero.')
case(L, 'The middle sample', 'Return the middle item of a nonempty, odd-length list in its original order.', 'data',
     'sorted(data)[len(data)//2]', 'data[len(data)//2]', [([2], 2), ([8, 1, 5], 1), ([3, 4, 5], 4)],
     'Sorting finds the median value. To find the sample recorded halfway through, keep the original order.')
case(S, 'One prefix only', 'Remove one leading ID- if present. Keep everything after it unchanged.', 'text',
     "text.lstrip('ID-')", "text.removeprefix('ID-')", [('ID-7', '7'), ('A4', 'A4'), ('ID-D4', 'D4')],
     'lstrip treats its argument as a set of characters. It can eat the first D of the actual code. removeprefix matches the exact sequence once.')
case(D, 'One raised flag', 'Return True if at least one flag is True. No flags means False.', 'flags',
     'bool(flags)', 'any(flags)', [([], False), ([False], False), ([True, False], True)],
     'A nonempty list is truthy even when every flag is False. any checks the flags themselves.')
case(B, 'The parcel limit', 'Return True if a parcel weighs at most 10 kg. The weight can include a fraction.', 'kg',
     'int(kg) <= 10', 'kg <= 10', [(10.5, False), (10, True), (11.5, False)],
     'Converting 10.5 to an integer discards half a kilogram before the check. Compare the original measurement with the limit.')
case(L, 'The latest three', 'Return up to the last three event IDs, oldest first. The input is already chronological.', 'events',
     'events[:3]', 'events[-3:]', [([2], [2]), ([3, 4, 5], [3, 4, 5]), ([2, 3, 4, 5], [3, 4, 5])],
     'Both slices agree on short lists. A fourth event separates the first three from the last three. A negative start leaves the order unchanged.')
case(S, 'A repeated suffix', 'Remove exactly one trailing .txt if present.', 'name',
     "name.replace('.txt', '')", "name.removesuffix('.txt')", [('x.txt', 'x'), ('x.txt.txt', 'x.txt'), ('y.csv', 'y.csv')],
     'replace removes every matching occurrence. removesuffix checks only the end and removes one copy.')
case(D, 'The approval list', 'Require a nonempty list of votes and unanimous approval.', 'votes',
     'all(votes)', 'bool(votes) and all(votes)', [([], False), ([True], True), ([True, False], False)],
     'all returns True on an empty list because it finds no false vote. Require at least one vote separately.')
case(B, 'A page of results', 'Each page has ten rows. Return the one-based page number for a one-based row number.', 'row',
     'row // 10 + 1', '(row - 1) // 10 + 1', [(1, 1), (10, 1), (11, 2)],
     'The tenth row still belongs to page one. Subtract one to count from zero before dividing. Add one to display the page number.')
case(L, 'The first match', 'Return the zero-based index of the first 7, or -1 if no 7 appears.', 'ids',
     'ids.index(7)', 'ids.index(7) if 7 in ids else -1', [([7, 7], 0), ([3, 7], 1), ([1, 3], -1)],
     'index raises ValueError for an absent item. A membership check separates that case from a valid index of zero.')
case(S, 'The postal code', 'Left-pad a string of digits with zeros until it has at least five characters. Preserve longer strings.', 'code',
     "code.rjust(5)", "code.zfill(5)", [('007', '00007'), ('12345', '12345'), ('123456', '123456')],
     'rjust uses spaces by default. zfill adds zeros and keeps any existing leading zeros.')
case(D, 'The item total', 'Return the sum of quantities in a dictionary keyed by numeric product IDs.', 'items',
     'sum(items)', 'sum(items.values())', [({}, 0), ({3: 3}, 3), ({2: 5, 7: 1}, 6)],
     'Iterating a dictionary yields its keys. Equal IDs and quantities can hide the error. Sum the values to count the items.')

assert len(rows) == 28
path = Path(__file__).resolve().parents[1] / 'src/lib/python-quiz.json'
content = json.dumps(rows, ensure_ascii=False, indent=2) + '\n'
if '--write' in sys.argv:
    path.write_text(content, encoding='utf8')
assert path.read_text(encoding='utf8') == content
print('Python verified all 84 inputs before and after repair. Each exercise has one failing input.')

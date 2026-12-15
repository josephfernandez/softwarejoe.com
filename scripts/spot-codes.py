"""Refresh the game card codes with python scripts/spot-codes.py using segno 1.6.6."""
from pathlib import Path
import segno

base = 'https://softwarejoe.com/spot-the-difference/'
codes = bytearray()
# Index zero is the two-change bonus. The remaining entries use permanent game IDs.
for i in range(379):
    url = base + (f'?p={i}&via=card' if i else '?via=card#harbor-short')
    qr = segno.make(url, version=5, error='m', boost_error=False, micro=False)
    assert qr.symbol_size(border=0) == (37, 37)
    bits = ''.join(str(bit) for row in qr.matrix for bit in row)
    codes.extend(int(bits.ljust(172 * 8, '0'), 2).to_bytes(172, 'big'))
(Path(__file__).resolve().parents[1] / 'src/assets/spot-codes.bin').write_bytes(codes)

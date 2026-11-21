from pathlib import Path
import re
s=Path('research/home.html').read_text(encoding='utf-8')
print(s[65000:])
print('LINKS', re.findall(r'href=["\x27]([^"\x27]+)',s))

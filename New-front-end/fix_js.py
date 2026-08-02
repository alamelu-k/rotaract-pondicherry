import re

path = r'c:\Users\STUDENT\OneDrive\Desktop\SHE_BUILDS_HACKATHON\New-front-end\portal.js'
with open(path, 'r', encoding='utf-8', errors='replace') as f:
    c = f.read()

# Fix switchView bannerMap - remove emoji from emoji field, use text
old = "var bm = { events:{sub:'Browse all events, register to volunteer, or support a cause.',emoji:'\U0001f64c'}, calendar:{sub:'Your registered events are highlighted in gold on the calendar.',emoji:'\U0001f4c5'}, profile:{sub:'Your volunteer profile, attendance record and certificates.',emoji:'\U0001f464'} };\n  document.getElementById('welcome-sub').textContent = bm[view].sub;\n  document.getElementById('welcome-emoji').textContent = bm[view].emoji;"

new = "var bm = { events:{sub:'Browse all events, register to volunteer, or support a cause.'}, calendar:{sub:'Your registered events are highlighted in gold on the calendar.'}, profile:{sub:'Your volunteer profile, attendance record and certificates.'} };\n  document.getElementById('welcome-sub').textContent = bm[view].sub;\n  document.getElementById('welcome-emoji').textContent = '';"

if old in c:
    c = c.replace(old, new)
    print('switchView bannerMap fixed')
else:
    print('Pattern not found, trying fallback...')
    # Remove all remaining 4-byte emoji
    c_new = re.sub(r'[\U00010000-\U0010ffff]', '', c)
    if c_new != c:
        c = c_new
        print('Removed remaining emoji via regex')

# Also remove any leftover broken ? sequences from original append
c = re.sub(r"emoji:'[^']*'", "emoji:''", c)

with open(path, 'w', encoding='utf-8') as f:
    f.write(c)
print('portal.js emoji fixed. Length:', len(c))

import re

path = r'c:\Users\STUDENT\OneDrive\Desktop\SHE_BUILDS_HACKATHON\New-front-end\portal.html'
with open(path, 'r', encoding='utf-8', errors='replace') as f:
    c = f.read()

# Replace all emoji in profile section icons with styled text badges
# Section icons
c = re.sub(r'<span class="profile-sec-icon">[^<]*</span>', '', c)

# QR modal emoji spans - replace with labeled spans
c = c.replace('<span>\U0001f64b</span><span id="qr-vol">', '<span style="color:#fbbf24;font-weight:700;font-size:0.75rem;">Name</span><span id="qr-vol">')
c = c.replace('<span>\U0001f4cd</span><span id="qr-loc">', '<span style="color:#fbbf24;font-weight:700;font-size:0.75rem;">Loc</span><span id="qr-loc">')
c = c.replace('<span>\U0001f4c5</span><span id="qr-dt">', '<span style="color:#fbbf24;font-weight:700;font-size:0.75rem;">Date</span><span id="qr-dt">')
c = c.replace('<span>\U0001faaa</span><span id="qr-rid">', '<span style="color:#fbbf24;font-weight:700;font-size:0.75rem;">ID</span><span id="qr-rid">')

# Remove any remaining broken emoji (shown as ?)
c = re.sub(r'[\U00010000-\U0010ffff]', '', c)
c = re.sub(r'\?\?+', '', c)

with open(path, 'w', encoding='utf-8') as f:
    f.write(c)
print('portal.html fixed')

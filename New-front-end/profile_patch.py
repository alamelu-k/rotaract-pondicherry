
PROFILE_JS = r"""

// ============================================================
// PROFILE VIEW  (no emoji - text labels used instead)
// ============================================================
var MOCK_VOLUNTEER_DATA = {
  cs1:{hours:5,role:'Event Coordinator'}, cs2:{hours:4,role:'Volunteer'},
  cs3:{hours:2,role:'Host'}, cs4:{hours:3,role:'Volunteer'},
  com1:{hours:8,role:'Blood Donor Coordinator'}, com2:{hours:4,role:'Clean-up Volunteer'},
  com3:{hours:7,role:'Health Camp Volunteer'}, com4:{hours:5,role:'Distribution Volunteer'},
  int1:{hours:6,role:'Event Marshal'}, int2:{hours:3,role:'Exchange Coordinator'},
  int3:{hours:2,role:'Campaign Volunteer'}, int4:{hours:4,role:'Event Volunteer'},
  pd1:{hours:18,role:'Lead Trainer'}, pd2:{hours:3,role:'Workshop Volunteer'},
  pd3:{hours:6,role:'Bootcamp Volunteer'}, pd4:{hours:4,role:'Pitch Event Volunteer'}
};

function isAttended(dateStr) {
  return parseEventDate(dateStr) < new Date();
}

function generateQRSVG(seed) {
  var M=21, C=9, S=M*C;
  function h(r,c){ var v=0,s=seed+'-'+r+'-'+c; for(var i=0;i<s.length;i++) v=((v<<5)-v+s.charCodeAt(i))|0; return Math.abs(v); }
  function det(r,c,br,bc){ var dr=r-br,dc=c-bc; if(dr===0||dr===6||dc===0||dc===6) return true; if(dr>=2&&dr<=4&&dc>=2&&dc<=4) return true; return false; }
  var rects='';
  for(var r=0;r<M;r++){
    for(var c=0;c<M;c++){
      var fill=false;
      if(r<7&&c<7) fill=det(r,c,0,0);
      else if(r<7&&c>=M-7) fill=det(r,c,0,M-7);
      else if(r>=M-7&&c<7) fill=det(r,c,M-7,0);
      else if(r===6||c===6) fill=(r+c)%2===0;
      else if(r===7||c===7||(r>=M-8&&c===7)) fill=false;
      else fill=h(r,c)%2===0;
      if(fill) rects+='<rect x="'+(c*C)+'" y="'+(r*C)+'" width="'+C+'" height="'+C+'" fill="#1a1a2e"/>';
    }
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" width="'+S+'" height="'+S+'" viewBox="0 0 '+S+' '+S+'"><rect width="'+S+'" height="'+S+'" fill="white"/>'+rects+'</svg>';
}

function renderProfile() {
  var regs = getRegistrations(session.gmail);
  var attended = regs.filter(function(id){ var ev=portalEvents.find(function(e){return e.id===id;}); return ev && isAttended(ev.date); });
  var upcoming = regs.filter(function(id){ var ev=portalEvents.find(function(e){return e.id===id;}); return ev && !isAttended(ev.date); });
  var totalHours = attended.reduce(function(s,id){return s+(MOCK_VOLUNTEER_DATA[id]?MOCK_VOLUNTEER_DATA[id].hours:0);},0);
  var rolesSet = {};
  attended.forEach(function(id){ if(MOCK_VOLUNTEER_DATA[id]) rolesSet[MOCK_VOLUNTEER_DATA[id].role]=1; });
  var rolesCount = Object.keys(rolesSet).length;

  // --- Section 1: Events Registered ---
  var evListEl = document.getElementById('profile-events-list');
  document.getElementById('prof-events-sub').textContent = regs.length+' registered  |  '+attended.length+' attended  |  upcoming: '+upcoming.length;
  if (!regs.length) {
    evListEl.innerHTML = '<div style="font-size:0.82rem;color:rgba(255,255,255,0.3);padding:1rem 0;">No events registered yet. Go to Events to register!</div>';
  } else {
    evListEl.innerHTML = regs.map(function(id) {
      var ev=portalEvents.find(function(e){return e.id===id;}); if(!ev) return '';
      var info=sectionLabels[ev.section];
      var att=isAttended(ev.date);
      return '<div class="prof-event-row">'
        +'<div class="prof-ev-cat-badge" style="background:'+( att?'rgba(74,222,128,0.1)':'rgba(96,165,250,0.1)')+';border:1px solid '+( att?'rgba(74,222,128,0.25)':'rgba(96,165,250,0.25)')+';border-radius:8px;padding:4px 8px;font-size:0.65rem;font-weight:700;color:'+(att?'#4ade80':'#93c5fd')+';">'+( att?'Attended':'Upcoming')+'</div>'
        +'<div class="prof-ev-body">'
        +'<div class="prof-ev-name">'+ev.name+'</div>'
        +'<div class="prof-ev-meta">'+ev.date+' &nbsp;|&nbsp; '+ev.location+'</div>'
        +'</div>'
        +'<button class="prof-qr-btn" onclick="openQRModal(\''+id+'\')">QR Pass</button>'
        +'</div>';
    }).join('');
  }

  // --- Section 2: Attendance ---
  var rate = regs.length ? Math.round((attended.length/regs.length)*100) : 0;
  document.getElementById('att-stats-grid').innerHTML =
    '<div class="att-stat-card"><div class="att-stat-num">'+attended.length+'</div><div class="att-stat-label">Events Attended</div></div>'
   +'<div class="att-stat-card"><div class="att-stat-num">'+totalHours+'</div><div class="att-stat-label">Hours Volunteered</div></div>'
   +'<div class="att-stat-card"><div class="att-stat-num">'+rolesCount+'</div><div class="att-stat-label">Roles Partaken</div></div>';
  document.getElementById('att-rate-wrap').innerHTML =
    '<div class="att-rate-label"><span class="att-rate-text">Attendance Rate</span><span class="att-rate-pct">'+rate+'%</span></div>'
   +'<div class="att-rate-track"><div class="att-rate-fill" id="att-fill" style="width:0%"></div></div>';
  setTimeout(function(){ var f=document.getElementById('att-fill'); if(f) f.style.width=rate+'%'; },100);

  var rolesHTML = attended.length ? '<div class="roles-title">Roles Partaken</div>'
    +attended.map(function(id){
      var ev=portalEvents.find(function(e){return e.id===id;}); if(!ev) return '';
      var d=MOCK_VOLUNTEER_DATA[id];
      return '<div class="role-row"><span class="role-dot"></span><span class="role-ev-name">'+ev.name+'</span><span class="role-badge">'+(d?d.role:'Volunteer')+'</span></div>';
    }).join('') : '';
  document.getElementById('roles-list').innerHTML = rolesHTML;

  // --- Section 3: Certificates ---
  var certListEl = document.getElementById('cert-list');
  if (!attended.length) {
    certListEl.innerHTML = '<div style="font-size:0.82rem;color:rgba(255,255,255,0.3);padding:1rem 0;">Attend events to earn certificates!</div>';
  } else {
    certListEl.innerHTML = attended.map(function(id){
      var ev=portalEvents.find(function(e){return e.id===id;}); if(!ev) return '';
      var info=sectionLabels[ev.section];
      return '<div class="cert-row">'
        +'<div class="cert-row-icon-text" style="width:36px;height:36px;border-radius:8px;background:linear-gradient(135deg,#143a6b,#2563eb);display:flex;align-items:center;justify-content:center;font-size:0.7rem;font-weight:800;color:#fbbf24;flex-shrink:0;">CERT</div>'
        +'<div class="cert-row-body">'
        +'<div class="cert-row-name">Certificate of Appreciation &mdash; '+ev.name+'</div>'
        +'<div class="cert-row-meta">'+info.label+' &nbsp;&bull;&nbsp; Issued: '+ev.date+'</div>'
        +'</div>'
        +'<button class="cert-view-btn" onclick="openCertModal(\''+id+'\')">View</button>'
        +'</div>';
    }).join('');
  }
}

function openQRModal(eventId) {
  var ev=portalEvents.find(function(e){return e.id===eventId;}); if(!ev) return;
  var regId='RAP-'+eventId.toUpperCase()+'-'+session.gmail.slice(0,3).toUpperCase();
  document.getElementById('qr-event-label').textContent=ev.name;
  document.getElementById('qr-vol').textContent=session.name;
  document.getElementById('qr-loc').textContent=ev.location;
  document.getElementById('qr-dt').textContent=ev.date;
  document.getElementById('qr-rid').textContent=regId;
  document.getElementById('qr-code-wrap').innerHTML=generateQRSVG(eventId+session.gmail);
  document.getElementById('qr-overlay').classList.add('open');
  document.body.style.overflow='hidden';
}
document.getElementById('qr-close').addEventListener('click',function(){document.getElementById('qr-overlay').classList.remove('open');document.body.style.overflow='';});
document.getElementById('qr-overlay').addEventListener('click',function(e){if(e.target===document.getElementById('qr-overlay')){document.getElementById('qr-overlay').classList.remove('open');document.body.style.overflow='';}});

function openCertModal(eventId) {
  var ev=portalEvents.find(function(e){return e.id===eventId;}); if(!ev) return;
  var role=(MOCK_VOLUNTEER_DATA[eventId]?MOCK_VOLUNTEER_DATA[eventId].role:'Volunteer');
  var certNum='RCP-2026-'+eventId.toUpperCase()+'-'+String(Math.abs(session.gmail.split('').reduce(function(a,c){return a+c.charCodeAt(0);},0))).slice(0,4);
  document.getElementById('cert-paper').innerHTML =
    '<div class="cert-outer-border"><div class="cert-inner-border"><div class="cert-content">'
    +'<div class="cert-header-row"><div><div class="cert-org-name">ROTARACT CLUB OF PONDICHERRY</div><div class="cert-org-sub">District 3234 &nbsp;|&nbsp; Sponsored by Rotary Club of Pondicherry Midtown</div></div></div>'
    +'<div class="cert-divider-gold"></div>'
    +'<div class="cert-main-title">Certificate of Appreciation</div>'
    +'<div class="cert-divider-gold"></div>'
    +'<div class="cert-presented">This is to proudly certify that</div>'
    +'<div class="cert-vol-name">'+session.name+'</div>'
    +'<div class="cert-body-text">has voluntarily and wholeheartedly contributed their time, energy, and dedication as a<br/><strong>'+role+'</strong> at the event</div>'
    +'<div class="cert-event-name">'+ev.name+'</div>'
    +'<div class="cert-event-detail">'+ev.date+' &nbsp;&nbsp;|&nbsp;&nbsp; '+ev.location+'</div>'
    +'<div class="cert-body-text" style="font-size:0.82rem;color:#666;">This recognition is bestowed in appreciation of their selfless service and commitment<br/>to the Rotaract values of Leadership, Fellowship, and Service above Self.</div>'
    +'<div class="cert-sigs">'
    +'<div class="cert-sig"><div style="font-family:Georgia,serif;font-size:1.1rem;color:#1a4f8f;margin-bottom:2px;font-style:italic;">Aravind S.</div><div class="cert-sig-line"></div><div class="cert-sig-name">Rtr. Aravind S.</div><div class="cert-sig-role">President, 2026-27</div></div>'
    +'<div class="cert-seal-center" style="font-family:Georgia,serif;font-size:2rem;color:#d4a017;font-weight:900;border:3px solid #d4a017;border-radius:50%;width:70px;height:70px;display:flex;align-items:center;justify-content:center;">RAP</div>'
    +'<div class="cert-sig"><div style="font-family:Georgia,serif;font-size:1.1rem;color:#1a4f8f;margin-bottom:2px;font-style:italic;">Kavitha R.</div><div class="cert-sig-line"></div><div class="cert-sig-name">Rtr. Kavitha R.</div><div class="cert-sig-role">Secretary, 2026-27</div></div>'
    +'</div>'
    +'<div class="cert-footer-strip">Certificate No: <span class="cert-number">'+certNum+'</span> &nbsp;|&nbsp; Issued: '+ev.date+' &nbsp;|&nbsp; Rotaract Club of Pondicherry &nbsp;|&nbsp; District 3234</div>'
    +'</div></div></div>';
  document.getElementById('cert-overlay').classList.add('open');
  document.body.style.overflow='hidden';
}
document.getElementById('cert-close').addEventListener('click',function(){document.getElementById('cert-overlay').classList.remove('open');document.body.style.overflow='';});
document.getElementById('cert-overlay').addEventListener('click',function(e){if(e.target===document.getElementById('cert-overlay')){document.getElementById('cert-overlay').classList.remove('open');document.body.style.overflow='';}});
"""

with open(r'c:\Users\STUDENT\OneDrive\Desktop\SHE_BUILDS_HACKATHON\New-front-end\portal.js', 'r', encoding='utf-8', errors='replace') as f:
    content = f.read()

cut = content.find('// PROFILE VIEW')
if cut == -1:
    cut = content.find('// ============================================================\n// PROFILE VIEW')
base = content[:cut].rstrip() if cut > 0 else content.rstrip()

final = base + '\n' + PROFILE_JS

with open(r'c:\Users\STUDENT\OneDrive\Desktop\SHE_BUILDS_HACKATHON\New-front-end\portal.js', 'w', encoding='utf-8') as f:
    f.write(final)

print('portal.js profile section rewritten. Total chars:', len(final))

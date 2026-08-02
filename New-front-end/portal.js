// ============================================================
// PORTAL.JS — Volunteer Portal Logic
// ============================================================

// ---- Auth guard ----
const session = getSession();
if (!session) { 
  window.location.href = 'login.html';
}

const userEmail = (session.email || session.gmail || 'volunteer@rotaract.org').toLowerCase();
const userName = session.name || 'Volunteer';
const userBlood = session.bloodGroup || session.blood_group || 'O+';
const userOcc = session.occupation || 'college-student';
const userAvail = session.availability || 'weekend';

// Pre-seed initial registered events if account is new so user immediately sees calendar & profile features!
if (getRegistrations(userEmail).length === 0) {
  ['cs1', 'com1', 'pd1'].forEach(id => addRegistration(userEmail, id));
}

// ---- Populate UI with user info ----
const initials = userName.split(' ').filter(Boolean).map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'V';

const navAvatar = document.getElementById('nav-avatar');
if (navAvatar) navAvatar.textContent = initials;

const navUsername = document.getElementById('nav-username');
if (navUsername) navUsername.textContent = userName;

const welcomeMsg = document.getElementById('welcome-msg');
if (welcomeMsg) welcomeMsg.textContent = `Welcome, ${userName.split(' ')[0]}!`;

const sidebarAvatar = document.getElementById('sidebar-avatar');
if (sidebarAvatar) sidebarAvatar.textContent = initials;

const sidebarName = document.getElementById('sidebar-name');
if (sidebarName) sidebarName.textContent = userName;

const sidebarEmail = document.getElementById('sidebar-email');
if (sidebarEmail) sidebarEmail.textContent = userEmail;

const occupationLabels = {
  'school-student': 'School Student', 'college-student': 'College Student',
  'teacher': 'Teacher', 'doctor': 'Doctor', 'none': 'Other'
};
const availabilityLabels = {
  'full-timer': 'Full-time', 'part-timer': 'Part-time', 'weekend': 'Weekends', 'weekday': 'Weekdays'
};

const sidebarChips = document.getElementById('sidebar-chips');
if (sidebarChips) {
  sidebarChips.innerHTML = `
    <span class="profile-chip blood">🩸 ${userBlood}</span>
    <span class="profile-chip">${occupationLabels[userOcc] || userOcc}</span>
    <span class="profile-chip">${availabilityLabels[userAvail] || userAvail}</span>`;
}

// ---- Logout ----
const logoutBtn = document.getElementById('logout-btn');
if (logoutBtn) {
  logoutBtn.addEventListener('click', (e) => {
    e.preventDefault();
    clearSession();
    window.location.href = 'index.html';
  });
}

// ============================================================
// EVENTS DATA
// ============================================================
const portalEvents = [
  { id:'cs1', section:'club-service', date:'Jul 15, 2026', name:'Retro Night Fellowship', location:'Sri Manakula Vinayagar Hall, Pondicherry', volunteersNeeded:20, goal:50000, raised:22000, desc:'An unforgettable evening of throwback costumes, dance, and bonding among 50+ members.' },
  { id:'cs2', section:'club-service', date:'Jun 28, 2026', name:'Installation Ceremony 2026–27', location:'Hotel Atithi, Pondicherry', volunteersNeeded:30, goal:75000, raised:55000, desc:'New board formally inducted with guest of honour Rtn. Dr. Meera Krishnan.' },
  { id:'cs3', section:'club-service', date:'May 10, 2026', name:'Monthly Fireside Chat', location:'Rotaract Club HQ, Pondicherry', volunteersNeeded:10, goal:15000, raised:9000, desc:'Candid conversations on club goals with pizza, chai, and community spirit.' },
  { id:'cs4', section:'club-service', date:'Apr 22, 2026', name:'Member Appreciation Day', location:'Alliance Française, Pondicherry', volunteersNeeded:15, goal:25000, raised:25000, desc:'Top volunteers recognised with certificates and the coveted Golden Gear Award.' },
  { id:'com1', section:'community-service', date:'Jul 6, 2026', name:'Mega Blood Donation Camp', location:'JIPMER Campus, Pondicherry', volunteersNeeded:40, goal:100000, raised:43000, desc:'120+ units collected with Pondicherry AIDS Control Society.' },
  { id:'com2', section:'community-service', date:'Jun 5, 2026', name:'Beach Clean-up Drive', location:'Promenade Beach, Pondicherry', volunteersNeeded:80, goal:30000, raised:18500, desc:'200 volunteers cleared 1.5 tonnes of waste on World Environment Day.' },
  { id:'com3', section:'community-service', date:'May 18, 2026', name:'Free Eye Check-up Camp', location:'Aravind Eye Hospital Outreach, Villupuram', volunteersNeeded:25, goal:80000, raised:61000, desc:'350+ residents screened, 40 cataract surgeries facilitated.' },
  { id:'com4', section:'community-service', date:'Apr 2, 2026', name:'School Kit Distribution', location:'Govt. Schools, Villianur Block', volunteersNeeded:35, goal:60000, raised:60000, desc:'Bags & stationery given to 500 govt school children across 4 villages.' },
  { id:'int1', section:'international-service', date:'Jul 20, 2026', name:'District 3234 Multi-Club Rally', location:'JN Indoor Stadium, Chennai', volunteersNeeded:50, goal:200000, raised:95000, desc:'500+ Rotaractors from across the district — Pondicherry hosted the opening.' },
  { id:'int2', section:'international-service', date:'Jun 12, 2026', name:'Twin Club Exchange — Malaysia', location:'Virtual + Alliance Française', volunteersNeeded:12, goal:40000, raised:12000, desc:'Cultural exchange & joint project planning with RAC Kuala Lumpur.' },
  { id:'int3', section:'international-service', date:'Mar 22, 2026', name:'World Water Day Campaign', location:'Online + Oulgaret, Pondicherry', volunteersNeeded:20, goal:25000, raised:25000, desc:'Global relay with 15 partner clubs — 2M+ impressions.' },
  { id:'int4', section:'international-service', date:'Feb 23, 2026', name:'Rotaract Day Celebration', location:'Bharathidasan Auditorium, Pondicherry', volunteersNeeded:30, goal:50000, raised:22000, desc:'Livestreamed with clubs from Sri Lanka, Bangladesh & Nepal.' },
  { id:'pd1', section:'professional-development', date:'Jul 26, 2026', name:'RYLA 2026 — Lead Forward', location:'Pegasus Institute, Pondicherry', volunteersNeeded:25, goal:150000, raised:68000, desc:'3-day leadership camp at Pegasus with 80 emerging leaders.' },
  { id:'pd2', section:'professional-development', date:'Jun 20, 2026', name:'Resume & LinkedIn Workshop', location:'Pondicherry University Auditorium', volunteersNeeded:10, goal:20000, raised:8500, desc:'Industry professionals guided 60 students on professional profiles.' },
  { id:'pd3', section:'professional-development', date:'May 3, 2026', name:'Public Speaking Bootcamp', location:'Hotel Accord, Pondicherry', volunteersNeeded:8, goal:35000, raised:35000, desc:'Two-day intensive with Toastmasters — 35 participants earned certificates.' },
  { id:'pd4', section:'professional-development', date:'Mar 15, 2026', name:'Startup Pitch Night', location:'PIPDIC Innovation Hub, Pondicherry', volunteersNeeded:15, goal:75000, raised:31000, desc:'5 startups pitched to angel investors — 2 received seed funding.' },
];

const MONTH_NAMES = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const SHORT_MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

const sectionLabels = {
  'club-service':            { label:'Club Service',            tag:'tag-club',          cls:'pec-club',          icon:'⚙️' },
  'community-service':       { label:'Community Service',       tag:'tag-community',     cls:'pec-community',     icon:'❤️' },
  'international-service':   { label:'International Service',   tag:'tag-international', cls:'pec-international', icon:'🌐' },
  'professional-development':{ label:'Professional Development', tag:'tag-professional',  cls:'pec-professional',  icon:'💡' }
};

function formatINR(n) { return '₹' + n.toLocaleString('en-IN'); }
function pct(r, g) { return Math.min(100, Math.round((r / g) * 100)); }

function parseEventDate(dateStr) {
  const clean = dateStr.replace(',', '');
  const parts = clean.split(' ');
  const mon = SHORT_MONTHS.indexOf(parts[0]);
  const day = parseInt(parts[1]);
  const year = parseInt(parts[2]);
  return new Date(year, mon, day);
}

function getLocalRegs() {
  return getRegistrations(userEmail);
}

// ============================================================
// VIEW SWITCHING
// ============================================================
let currentView = 'events';

function switchView(view) {
  currentView = view;
  const eventsView = document.getElementById('events-view');
  const calendarView = document.getElementById('calendar-view');
  const profileView = document.getElementById('profile-view');

  if (eventsView) eventsView.style.display   = view === 'events'   ? 'block' : 'none';
  if (calendarView) calendarView.style.display = view === 'calendar' ? 'block' : 'none';
  if (profileView) profileView.style.display  = view === 'profile'  ? 'block' : 'none';
  
  const navEvents = document.getElementById('nav-events');
  const navCalendar = document.getElementById('nav-calendar');
  const navProfile = document.getElementById('nav-profile');

  if (navEvents) navEvents.classList.toggle('active', view === 'events');
  if (navCalendar) navCalendar.classList.toggle('active', view === 'calendar');
  if (navProfile) navProfile.classList.toggle('active', view === 'profile');
  
  const bm = { 
    events: { sub: 'Browse all events below, register to volunteer, or support a cause as a sponsor.', emoji: '🚀' },
    calendar: { sub: 'Your registered events are highlighted in gold on the calendar.', emoji: '📅' },
    profile: { sub: 'Your volunteer profile, attendance record and certificates.', emoji: '🏆' } 
  };
  const welcomeSub = document.getElementById('welcome-sub');
  const welcomeEmoji = document.getElementById('welcome-emoji');
  if (welcomeSub) welcomeSub.textContent = bm[view].sub;
  if (welcomeEmoji) welcomeEmoji.textContent = bm[view].emoji;
  
  if (view === 'calendar') renderCalendar();
  if (view === 'profile')  renderProfile();
}

// ============================================================
// RENDER EVENTS LIST
// ============================================================
let activeFilter = 'all';

function renderEvents(filter) {
  const grid = document.getElementById('portal-events-grid');
  const badge = document.getElementById('events-count-badge');
  if (!grid) return;

  const filtered = filter === 'all' ? portalEvents : portalEvents.filter(e => e.section === filter);
  if (badge) badge.textContent = `${filtered.length} Event${filtered.length !== 1 ? 's' : ''}`;

  if (!filtered.length) {
    grid.innerHTML = `<div class="no-events-msg"><div class="no-icon">🔍</div>No events found for this filter.</div>`;
    return;
  }

  const regs = getLocalRegs();

  grid.innerHTML = filtered.map(ev => {
    const info = sectionLabels[ev.section] || { label:'Event', tag:'tag-club', cls:'pec-club' };
    const p = pct(ev.raised, ev.goal);
    const registered = regs.includes(ev.id);
    const fullyFunded = ev.raised >= ev.goal
      ? `<div style="font-size:0.67rem;color:#4ade80;text-align:right;margin-top:3px;">✅ Fully Funded</div>` : '';

    return `
    <div class="portal-event-card ${info.cls}" id="pcard-${ev.id}">
      <div class="pec-top">
        <span class="pec-category-tag ${info.tag}">${info.label}</span>
        <span class="pec-date">${ev.date}</span>
      </div>
      <div class="pec-name">${ev.name}</div>
      <div class="pec-desc">${ev.desc}</div>
      <div class="pec-meta">
        <span class="pec-meta-item">📍 ${ev.location}</span>
        <span class="pec-meta-item">👥 ${ev.volunteersNeeded} Volunteers Needed</span>
      </div>
      <div class="pec-progress-wrap">
        <div class="pec-progress-labels">
          <span class="pec-raised" id="p-raised-${ev.id}">Raised ${formatINR(ev.raised)} / ${formatINR(ev.goal)}</span>
          <span class="pec-pct" id="p-pct-${ev.id}">${p}%</span>
        </div>
        <div class="pec-track">
          <div class="pec-fill" id="p-bar-${ev.id}" style="width:0%"></div>
        </div>
        ${fullyFunded}
      </div>
      <div class="pec-actions">
        <button class="pec-btn-sponsor" onclick="portalSponsorClick()">💛 Sponsor Now</button>
        <button class="pec-btn-volunteer ${registered ? 'registered' : ''}" id="vol-btn-${ev.id}"
          onclick="volunteerRegister('${ev.id}')" ${registered ? 'disabled' : ''}>
          ${registered ? '✅ Registered' : '🙋 Volunteer'}
        </button>
      </div>
    </div>`;
  }).join('');

  setTimeout(() => {
    filtered.forEach(ev => {
      const bar = document.getElementById(`p-bar-${ev.id}`);
      if (bar) bar.style.width = pct(ev.raised, ev.goal) + '%';
    });
  }, 80);
}

// Filter chips
document.querySelectorAll('.filter-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    activeFilter = chip.getAttribute('data-filter');
    renderEvents(activeFilter);
  });
});

// ============================================================
// CALENDAR STATE & LOGIC
// ============================================================
const today = new Date();
let calYear  = today.getFullYear();
let calMonth = today.getMonth();

function getCalendarEventMap() {
  const regs = getLocalRegs();
  const map = {};
  regs.forEach(id => {
    const ev = portalEvents.find(e => e.id === id);
    if (!ev) return;
    const d = parseEventDate(ev.date);
    const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    if (!map[key]) map[key] = [];
    map[key].push({ name: ev.name, id: ev.id, location: ev.location, section: ev.section, date: ev.date });
  });
  return map;
}

function updateSidebarCalCount() {
  const regs = getLocalRegs();
  const el = document.getElementById('sidebar-cal-count');
  if (el) el.textContent = regs.length > 0 ? regs.length : '';
}

function renderCalendar() {
  const eventMap = getCalendarEventMap();

  const calMonthLabel = document.getElementById('cal-month-label');
  if (calMonthLabel) calMonthLabel.textContent = `${MONTH_NAMES[calMonth]} ${calYear}`;

  const regs = getLocalRegs();
  const summaryEl = document.getElementById('cal-summary');
  if (summaryEl) {
    if (regs.length === 0) {
      summaryEl.innerHTML = `<div style="font-size:0.78rem;color:rgba(255,255,255,0.3);padding:4px 0;">Register for events to see them on your calendar ✨</div>`;
    } else {
      summaryEl.innerHTML = regs.map(id => {
        const ev = portalEvents.find(e => e.id === id);
        if (!ev) return '';
        return `
          <div class="cal-summary-chip" onclick="jumpToDate('${ev.date}')">
            <span class="cal-summary-dot"></span>
            <span class="cal-summary-name">${ev.name}</span>
            <span class="cal-summary-date">&nbsp;· ${ev.date}</span>
          </div>`;
      }).join('');
    }
  }

  const firstDay = new Date(calYear, calMonth, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const daysInPrevMonth = new Date(calYear, calMonth, 0).getDate();

  const daysEl = document.getElementById('cal-days');
  if (!daysEl) return;
  
  let html = '';

  for (let i = firstDay - 1; i >= 0; i--) {
    const d = daysInPrevMonth - i;
    html += `<div class="cal-day other-month"><div class="cal-day-num">${d}</div></div>`;
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const isToday = (day === today.getDate() && calMonth === today.getMonth() && calYear === today.getFullYear());
    const key = `${calYear}-${calMonth}-${day}`;
    const evs = eventMap[key] || [];

    const dotsHTML = evs.length ? `<div class="cal-day-dots">${evs.map(() => `<span class="cal-dot"></span>`).join('')}</div>` : '';
    const nameLabelHTML = evs.length ? `<div class="cal-day-event-label">${evs[0].name}</div>` : '';

    html += `
      <div class="cal-day ${isToday ? 'today' : ''} ${evs.length ? 'has-event' : ''}"
           onclick="calDayClick(${calYear}, ${calMonth}, ${day})">
        <div class="cal-day-num">${day}</div>
        ${dotsHTML}
        ${nameLabelHTML}
      </div>`;
  }

  const totalCellsSoFar = firstDay + daysInMonth;
  const remaining = (7 - (totalCellsSoFar % 7)) % 7;
  for (let i = 1; i <= remaining; i++) {
    html += `<div class="cal-day other-month"><div class="cal-day-num">${i}</div></div>`;
  }

  daysEl.innerHTML = html;
}

const calPrev = document.getElementById('cal-prev');
if (calPrev) {
  calPrev.addEventListener('click', () => {
    calMonth--;
    if (calMonth < 0) { calMonth = 11; calYear--; }
    renderCalendar();
  });
}

const calNext = document.getElementById('cal-next');
if (calNext) {
  calNext.addEventListener('click', () => {
    calMonth++;
    if (calMonth > 11) { calMonth = 0; calYear++; }
    renderCalendar();
  });
}

function jumpToDate(dateStr) {
  const d = parseEventDate(dateStr);
  calYear = d.getFullYear();
  calMonth = d.getMonth();
  renderCalendar();
  setTimeout(() => calDayClick(d.getFullYear(), d.getMonth(), d.getDate()), 50);
}

function calDayClick(year, month, day) {
  const key = `${year}-${month}-${day}`;
  const eventMap = getCalendarEventMap();
  const evs = eventMap[key];
  if (!evs || !evs.length) return;

  const panel = document.getElementById('cal-detail-panel');
  if (!panel) return;

  const detailTitle = document.getElementById('cal-detail-title');
  if (detailTitle) detailTitle.textContent = `${MONTH_NAMES[month]} ${day}, ${year}`;
  
  const listEl = document.getElementById('cal-detail-list');
  if (listEl) {
    listEl.innerHTML = evs.map(e => {
      const fullEv = portalEvents.find(p => p.id === e.id);
      return `
        <div class="cal-detail-card">
          <div class="cal-detail-name">${e.name}</div>
          <div class="cal-detail-meta">📍 ${e.location} &nbsp;·&nbsp; ${e.date}</div>
          <div style="font-size:0.75rem;color:rgba(255,255,255,0.6);margin-top:4px;">${fullEv ? fullEv.desc : ''}</div>
          <div style="margin-top:8px;">
            <button class="prof-qr-btn" onclick="openQRModal('${e.id}')">📱 Pass QR</button>
          </div>
        </div>`;
    }).join('');
  }

  panel.style.display = 'block';
  panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

const calDetailClose = document.getElementById('cal-detail-close');
if (calDetailClose) {
  calDetailClose.addEventListener('click', () => {
    const panel = document.getElementById('cal-detail-panel');
    if (panel) panel.style.display = 'none';
  });
}

// ============================================================
// VOLUNTEER REGISTRATION
// ============================================================
async function volunteerRegister(eventId) {
  const regs = getLocalRegs();
  if (regs.includes(eventId)) return;

  const ev = portalEvents.find(e => e.id === eventId);
  if (!ev) return;

  // Send registration to backend
  const regResult = await registerEventBackend(eventId);
  let regCode = "RAP-" + eventId.toUpperCase() + "-PASS";
  if (regResult && regResult.registration_code) {
    regCode = regResult.registration_code;
    await scanAttendanceBackend(regCode);
  }

  addRegistration(userEmail, eventId);

  const btn = document.getElementById(`vol-btn-${eventId}`);
  if (btn) {
    btn.textContent = '✅ Registered';
    btn.classList.add('registered');
    btn.disabled = true;
  }

  updateSidebarCalCount();

  const vcmEvName = document.getElementById('vcm-event-name');
  if (vcmEvName) vcmEvName.textContent = ev.name;

  const vcmVolName = document.getElementById('vcm-vol-name');
  if (vcmVolName) vcmVolName.textContent = userName;

  const vcmLoc = document.getElementById('vcm-location');
  if (vcmLoc) vcmLoc.textContent = ev.location;

  const vcmDate = document.getElementById('vcm-date');
  if (vcmDate) vcmDate.textContent = ev.date;

  const vcmBlood = document.getElementById('vcm-blood');
  if (vcmBlood) vcmBlood.textContent = userBlood;

  const vcmRegId = document.getElementById('vcm-reg-id');
  if (vcmRegId) vcmRegId.textContent = regCode;

  const vcmSub = document.getElementById('vcm-cal-sub');
  if (vcmSub) vcmSub.textContent = `${ev.date} saved to My Calendar & Attendance Recorded`;

  const vcmOverlay = document.getElementById('vcm-overlay');
  if (vcmOverlay) {
    vcmOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
}

const vcmClose = document.getElementById('vcm-close');
if (vcmClose) {
  vcmClose.addEventListener('click', () => {
    const vcmOverlay = document.getElementById('vcm-overlay');
    if (vcmOverlay) vcmOverlay.classList.remove('open');
    document.body.style.overflow = '';
    if (currentView === 'calendar') renderCalendar();
  });
}

// ============================================================
// SPONSOR
// ============================================================
function portalSponsorClick() {
  window.location.href = 'index.html#communities';
}

// ============================================================
// PROFILE VIEW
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

function renderProfile() {
  var regs = getLocalRegs();
  var attended = regs.filter(function(id){ var ev=portalEvents.find(function(e){return e.id===id;}); return ev && isAttended(ev.date); });
  var upcoming = regs.filter(function(id){ var ev=portalEvents.find(function(e){return e.id===id;}); return ev && !isAttended(ev.date); });
  var totalHours = attended.reduce(function(s,id){return s+(MOCK_VOLUNTEER_DATA[id]?MOCK_VOLUNTEER_DATA[id].hours:4);},0);
  var rolesSet = {};
  attended.forEach(function(id){ if(MOCK_VOLUNTEER_DATA[id]) rolesSet[MOCK_VOLUNTEER_DATA[id].role]=1; });
  var rolesCount = Object.keys(rolesSet).length || (attended.length ? 1 : 0);

  // Section 1: Registered Events
  var evListEl = document.getElementById('profile-events-list');
  var profEvSub = document.getElementById('prof-events-sub');
  if (profEvSub) profEvSub.textContent = regs.length+' registered  |  '+attended.length+' attended  |  upcoming: '+upcoming.length;
  
  if (evListEl) {
    if (!regs.length) {
      evListEl.innerHTML = '<div style="font-size:0.82rem;color:rgba(255,255,255,0.3);padding:1rem 0;">No events registered yet. Go to Events to register!</div>';
    } else {
      evListEl.innerHTML = regs.map(function(id) {
        var ev=portalEvents.find(function(e){return e.id===id;}); if(!ev) return '';
        var att=isAttended(ev.date);
        return '<div class="prof-event-row">'
          +'<div class="prof-ev-cat-badge" style="background:'+( att?'rgba(74,222,128,0.1)':'rgba(96,165,250,0.1)')+';border:1px solid '+( att?'rgba(74,222,128,0.25)':'rgba(96,165,250,0.25)')+';border-radius:8px;padding:4px 8px;font-size:0.65rem;font-weight:700;color:'+(att?'#4ade80':'#93c5fd')+';">'+( att?'Attended':'Upcoming')+'</div>'
          +'<div class="prof-ev-body">'
          +'<div class="prof-ev-name">'+ev.name+'</div>'
          +'<div class="prof-ev-meta">'+ev.date+' &nbsp;|&nbsp; '+ev.location+'</div>'
          +'</div>'
          +'<button class="prof-qr-btn" onclick="openQRModal(\''+id+'\')">📱 QR Pass</button>'
          +'</div>';
      }).join('');
    }
  }

  // Section 2: Attendance
  var rate = regs.length ? Math.round((attended.length/regs.length)*100) : 0;
  var attGrid = document.getElementById('att-stats-grid');
  if (attGrid) {
    attGrid.innerHTML =
      '<div class="att-stat-card"><div class="att-stat-num">'+attended.length+'</div><div class="att-stat-label">Events Attended</div></div>'
     +'<div class="att-stat-card"><div class="att-stat-num">'+totalHours+'</div><div class="att-stat-label">Hours Volunteered</div></div>'
     +'<div class="att-stat-card"><div class="att-stat-num">'+rolesCount+'</div><div class="att-stat-label">Roles Partaken</div></div>';
  }

  var attRateWrap = document.getElementById('att-rate-wrap');
  if (attRateWrap) {
    attRateWrap.innerHTML =
      '<div class="att-rate-label"><span class="att-rate-text">Attendance Rate</span><span class="att-rate-pct">'+rate+'%</span></div>'
     +'<div class="att-rate-track"><div class="att-rate-fill" id="att-fill" style="width:0%"></div></div>';
    setTimeout(function(){ var f=document.getElementById('att-fill'); if(f) f.style.width=rate+'%'; },100);
  }

  var rolesList = document.getElementById('roles-list');
  if (rolesList) {
    var rolesHTML = attended.length ? '<div class="roles-title">Roles Partaken</div>'
      +attended.map(function(id){
        var ev=portalEvents.find(function(e){return e.id===id;}); if(!ev) return '';
        var d=MOCK_VOLUNTEER_DATA[id];
        return '<div class="role-row"><span class="role-dot"></span><span class="role-ev-name">'+ev.name+'</span><span class="role-badge">'+(d?d.role:'Event Volunteer')+'</span></div>';
      }).join('') : '';
    rolesList.innerHTML = rolesHTML;
  }

  // Section 3: Certificates
  var certListEl = document.getElementById('cert-list');
  if (certListEl) {
    if (!attended.length) {
      certListEl.innerHTML = '<div style="font-size:0.82rem;color:rgba(255,255,255,0.3);padding:1rem 0;">Attend events to earn certificates!</div>';
    } else {
      certListEl.innerHTML = attended.map(function(id){
        var ev=portalEvents.find(function(e){return e.id===id;}); if(!ev) return '';
        var info=sectionLabels[ev.section] || { label:'Service' };
        return '<div class="cert-row">'
          +'<div class="cert-row-icon-text" style="width:36px;height:36px;border-radius:8px;background:linear-gradient(135deg,#143a6b,#2563eb);display:flex;align-items:center;justify-content:center;font-size:0.7rem;font-weight:800;color:#fbbf24;flex-shrink:0;">CERT</div>'
          +'<div class="cert-row-body">'
          +'<div class="cert-row-name">Certificate of Appreciation &mdash; '+ev.name+'</div>'
          +'<div class="cert-row-meta">'+info.label+' &nbsp;&bull;&nbsp; Issued: '+ev.date+'</div>'
          +'</div>'
          +'<button class="cert-view-btn" onclick="openCertModal(\''+id+'\')">🏆 View</button>'
          +'</div>';
      }).join('');
    }
  }
}

function openQRModal(eventId) {
  var ev = portalEvents.find(function(e){return e.id===eventId;}); if(!ev) return;
  var regId = 'RAP-' + eventId.toUpperCase() + '-' + userName.slice(0,3).toUpperCase();
  
  const label = document.getElementById('qr-event-label');
  if (label) label.textContent = ev.name;

  const vol = document.getElementById('qr-vol');
  if (vol) vol.textContent = userName;

  const loc = document.getElementById('qr-loc');
  if (loc) loc.textContent = ev.location;

  const dt = document.getElementById('qr-dt');
  if (dt) dt.textContent = ev.date;

  const rid = document.getElementById('qr-rid');
  if (rid) rid.textContent = regId;

  var backendQRUrl = API_URL + '/registrations/' + eventId + '/qr';
  const qrWrap = document.getElementById('qr-code-wrap');
  if (qrWrap) {
    qrWrap.innerHTML = '<img src="' + backendQRUrl + '" alt="QR Pass" style="width:180px;height:180px;border-radius:12px;box-shadow:0 4px 12px rgba(0,0,0,0.15);"/>';
  }

  const qrOverlay = document.getElementById('qr-overlay');
  if (qrOverlay) {
    qrOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
}

const qrClose = document.getElementById('qr-close');
if (qrClose) {
  qrClose.addEventListener('click', function(){
    const qrOverlay = document.getElementById('qr-overlay');
    if (qrOverlay) qrOverlay.classList.remove('open');
    document.body.style.overflow = '';
  });
}

async function openCertModal(eventId) {
  var ev = portalEvents.find(function(e){return e.id===eventId;}); if(!ev) return;
  var role = (MOCK_VOLUNTEER_DATA[eventId] ? MOCK_VOLUNTEER_DATA[eventId].role : 'Event Volunteer');
  var certNum = 'ROT-CERT-2026-' + eventId.toUpperCase();
  var downloadUrl = API_URL + '/certificates/' + certNum + '/download';

  const certPaper = document.getElementById('cert-paper');
  if (certPaper) {
    certPaper.innerHTML =
      '<div class="cert-outer-border"><div class="cert-inner-border"><div class="cert-content">'
      +'<div class="cert-header-row"><div><div class="cert-org-name">ROTARACT CLUB OF PONDICHERRY</div><div class="cert-org-sub">District 3234 &nbsp;|&nbsp; Sponsored by Rotary Club of Pondicherry Midtown</div></div></div>'
      +'<div class="cert-divider-gold"></div>'
      +'<div class="cert-main-title">Certificate of Appreciation</div>'
      +'<div class="cert-divider-gold"></div>'
      +'<div class="cert-presented">This is to proudly certify that</div>'
      +'<div class="cert-vol-name">'+userName+'</div>'
      +'<div class="cert-body-text">has voluntarily and wholeheartedly contributed their time, energy, and dedication as a<br/><strong>'+role+'</strong> at the event</div>'
      +'<div class="cert-event-name">'+ev.name+'</div>'
      +'<div class="cert-event-detail">'+ev.date+' &nbsp;&nbsp;|&nbsp;&nbsp; '+ev.location+'</div>'
      +'<div class="cert-body-text" style="font-size:0.82rem;color:#666;">This recognition is bestowed in appreciation of their selfless service and commitment<br/>to the Rotaract values of Leadership, Fellowship, and Service above Self.</div>'
      +'<div class="cert-sigs">'
      +'<div class="cert-sig"><div style="font-family:Georgia,serif;font-size:1.1rem;color:#1a4f8f;margin-bottom:2px;font-style:italic;">Aravind S.</div><div class="cert-sig-line"></div><div class="cert-sig-name">Rtr. Aravind S.</div><div class="cert-sig-role">President, 2026-27</div></div>'
      +'<div class="cert-seal-center" style="font-family:Georgia,serif;font-size:2rem;color:#d4a017;font-weight:900;border:3px solid #d4a017;border-radius:50%;width:70px;height:70px;display:flex;align-items:center;justify-content:center;">RAP</div>'
      +'<div class="cert-sig"><div style="font-family:Georgia,serif;font-size:1.1rem;color:#1a4f8f;margin-bottom:2px;font-style:italic;">Kavitha R.</div><div class="cert-sig-line"></div><div class="cert-sig-name">Rtr. Kavitha R.</div><div class="cert-sig-role">Secretary, 2026-27</div></div>'
      +'</div>'
      +'<div class="cert-footer-strip">Certificate No: <span class="cert-number">'+certNum+'</span> &nbsp;|&nbsp; Issued: '+ev.date+'</div>'
      +'<div style="margin-top:1.5rem;text-align:center;"><a href="'+downloadUrl+'" target="_blank" download class="btn-sponsor" style="display:inline-block;padding:10px 24px;border-radius:8px;background:#D90429;color:white;text-decoration:none;font-weight:700;font-size:0.9rem;">📥 Download PDF Certificate</a></div>'
      +'</div></div></div>';
  }

  const certOverlay = document.getElementById('cert-overlay');
  if (certOverlay) {
    certOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
}

const certClose = document.getElementById('cert-close');
if (certClose) {
  certClose.addEventListener('click', function(){
    const certOverlay = document.getElementById('cert-overlay');
    if (certOverlay) certOverlay.classList.remove('open');
    document.body.style.overflow = '';
  });
}

// ============================================================
// INIT
// ============================================================
renderEvents('all');
updateSidebarCalCount();

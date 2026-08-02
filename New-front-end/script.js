// ============================================================
// DATA MODEL — all 16 events with mock sponsorship state
// ============================================================
const eventsData = {
  'club-service': [
    {
      id: 'cs1', date: 'Jul 15, 2026', name: 'Retro Night Fellowship',
      location: 'Sri Manakula Vinayagar Hall, Pondicherry', volunteersNeeded: 20,
      sponsorshipGoal: 50000, raised: 22000,
      sponsors: ['Arun K.', 'Meera S.'],
      desc: 'An unforgettable evening of throwback costumes, dance, and bonding among 50+ members.'
    },
    {
      id: 'cs2', date: 'Jun 28, 2026', name: 'Installation Ceremony 2026–27',
      location: 'Hotel Atithi, Pondicherry', volunteersNeeded: 30,
      sponsorshipGoal: 75000, raised: 55000,
      sponsors: ['Rajesh T.', 'Priya N.', 'Sundar V.'],
      desc: 'New board formally inducted with guest of honour Rtn. Dr. Meera Krishnan.'
    },
    {
      id: 'cs3', date: 'May 10, 2026', name: 'Monthly Fireside Chat',
      location: 'Rotaract Club HQ, Pondicherry', volunteersNeeded: 10,
      sponsorshipGoal: 15000, raised: 9000,
      sponsors: ['Kavitha R.'],
      desc: 'Candid conversations on club goals with pizza, chai, and community spirit.'
    },
    {
      id: 'cs4', date: 'Apr 22, 2026', name: 'Member Appreciation Day',
      location: 'Alliance Française, Pondicherry', volunteersNeeded: 15,
      sponsorshipGoal: 25000, raised: 25000,
      sponsors: ['Deepak M.', 'Lakshmi P.'],
      desc: 'Top volunteers recognised with certificates and the coveted Golden Gear Award.'
    }
  ],
  'community-service': [
    {
      id: 'com1', date: 'Jul 6, 2026', name: 'Mega Blood Donation Camp',
      location: 'JIPMER Campus, Pondicherry', volunteersNeeded: 40,
      sponsorshipGoal: 100000, raised: 43000,
      sponsors: ['Venkat R.', 'Anitha S.'],
      desc: 'In partnership with Pondicherry AIDS Control Society — 120+ units collected at JIPMER.'
    },
    {
      id: 'com2', date: 'Jun 5, 2026', name: 'Beach Clean-up Drive',
      location: 'Promenade Beach, Pondicherry', volunteersNeeded: 80,
      sponsorshipGoal: 30000, raised: 18500,
      sponsors: ['Ravi K.'],
      desc: '200 volunteers cleared 1.5 tonnes of waste from Promenade Beach on World Environment Day.'
    },
    {
      id: 'com3', date: 'May 18, 2026', name: 'Free Eye Check-up Camp',
      location: 'Aravind Eye Hospital Outreach, Villupuram', volunteersNeeded: 25,
      sponsorshipGoal: 80000, raised: 61000,
      sponsors: ['Dr. Suresh M.', 'Hema V.', 'Arun P.'],
      desc: 'Partnered with Aravind Eye Hospital — 350+ residents screened, 40 cataract surgeries facilitated.'
    },
    {
      id: 'com4', date: 'Apr 2, 2026', name: 'School Kit Distribution',
      location: 'Govt. Schools, Villianur Block', volunteersNeeded: 35,
      sponsorshipGoal: 60000, raised: 60000,
      sponsors: ['Saravanan G.', 'Nithya L.'],
      desc: 'Notebooks, stationery & bags distributed to 500 government school children across 4 villages.'
    }
  ],
  'international-service': [
    {
      id: 'int1', date: 'Jul 20, 2026', name: 'District 3234 Multi-Club Rally',
      location: 'Jawaharlal Nehru Indoor Stadium, Chennai', volunteersNeeded: 50,
      sponsorshipGoal: 200000, raised: 95000,
      sponsors: ['Infosys Foundation', 'Rtn. Krishnaswamy'],
      desc: 'Grand assembly of 500+ Rotaractors from across the district — Pondicherry hosted the opening.'
    },
    {
      id: 'int2', date: 'Jun 12, 2026', name: 'Twin Club Exchange — Malaysia',
      location: 'Virtual + Alliance Française, Pondicherry', volunteersNeeded: 12,
      sponsorshipGoal: 40000, raised: 12000,
      sponsors: ['Bala S.'],
      desc: 'Virtual cultural exchange & joint project planning with RAC Kuala Lumpur.'
    },
    {
      id: 'int3', date: 'Mar 22, 2026', name: 'World Water Day Campaign',
      location: 'Online + Oulgaret, Pondicherry', volunteersNeeded: 20,
      sponsorshipGoal: 25000, raised: 25000,
      sponsors: ['Eco India Foundation'],
      desc: 'Global social media relay with 15 partner clubs — reached 2M+ impressions.'
    },
    {
      id: 'int4', date: 'Feb 23, 2026', name: 'Rotaract Day Celebration',
      location: 'Bharathidasan Auditorium, Pondicherry', volunteersNeeded: 30,
      sponsorshipGoal: 50000, raised: 22000,
      sponsors: ['Kumar N.', 'Siva R.'],
      desc: 'Joint celebrations livestreamed with clubs from Sri Lanka, Bangladesh & Nepal.'
    }
  ],
  'professional-development': [
    {
      id: 'pd1', date: 'Jul 26, 2026', name: 'RYLA 2026 — Lead Forward',
      location: 'Pegasus Institute, Pondicherry', volunteersNeeded: 25,
      sponsorshipGoal: 150000, raised: 68000,
      sponsors: ['Tech Mahindra CSR', 'Rtn. Anand G.'],
      desc: '3-day Rotary Youth Leadership Award camp at Pegasus with 80 emerging leaders.'
    },
    {
      id: 'pd2', date: 'Jun 20, 2026', name: 'Resume & LinkedIn Workshop',
      location: 'Pondicherry University Auditorium', volunteersNeeded: 10,
      sponsorshipGoal: 20000, raised: 8500,
      sponsors: ['Preethi S.'],
      desc: 'Industry professionals guided 60 students on crafting stellar professional profiles.'
    },
    {
      id: 'pd3', date: 'May 3, 2026', name: 'Public Speaking Bootcamp',
      location: 'Hotel Accord, Pondicherry', volunteersNeeded: 8,
      sponsorshipGoal: 35000, raised: 35000,
      sponsors: ['Toastmasters Pondicherry', 'Maha L.'],
      desc: 'Two-day intensive with Toastmasters — 35 participants earned certificates.'
    },
    {
      id: 'pd4', date: 'Mar 15, 2026', name: 'Startup Pitch Night',
      location: 'PIPDIC Innovation Hub, Pondicherry', volunteersNeeded: 15,
      sponsorshipGoal: 75000, raised: 31000,
      sponsors: ['Angel Network South India'],
      desc: '5 student startups pitched to angel investors — 2 received seed funding offers.'
    }
  ]
};

// Flat lookup for quick access
const allEvents = {};
Object.values(eventsData).forEach(section => section.forEach(e => { allEvents[e.id] = e; }));

// ============================================================
// HELPERS
// ============================================================
function formatINR(n) {
  return '₹' + n.toLocaleString('en-IN');
}

function pct(raised, goal) {
  return Math.min(100, Math.round((raised / goal) * 100));
}

// ============================================================
// RENDER EVENT CARDS
// ============================================================
function renderSponsors(sponsors) {
  if (!sponsors.length) return '';
  const chips = sponsors.map(s =>
    `<span class="sponsor-chip">⭐ ${s}</span>`
  ).join('');
  return `
    <div class="ecn-sponsors">
      <div class="ecn-sponsors-label">💛 Our Sponsors</div>
      <div class="ecn-sponsors-list" id="chips-${arguments[1]}">${chips}</div>
    </div>`;
}

function renderEventCard(ev) {
  const p = pct(ev.raised, ev.sponsorshipGoal);
  const fullyFunded = ev.raised >= ev.sponsorshipGoal;
  const fullyFundedBadge = fullyFunded
    ? `<div class="ecn-fully-funded">✅ Fully Funded! Goal Achieved.</div>` : '';
  const sponsorChips = ev.sponsors.length
    ? `<div class="ecn-sponsors">
        <div class="ecn-sponsors-label">💛 Our Sponsors</div>
        <div class="ecn-sponsors-list" id="chips-${ev.id}">${ev.sponsors.map(s => `<span class="sponsor-chip">⭐ ${s}</span>`).join('')}</div>
       </div>` : `<div class="ecn-sponsors"><div class="ecn-sponsors-label">💛 Sponsors</div><div class="ecn-sponsors-list" id="chips-${ev.id}"><span style="font-size:0.72rem;color:rgba(255,255,255,0.3)">Be the first to sponsor!</span></div></div>`;

  return `
  <div class="event-card-new" id="card-${ev.id}">
    <div class="ecn-top">
      <span class="ecn-date">${ev.date}</span>
    </div>
    <div class="ecn-name">${ev.name}</div>
    <div class="ecn-desc">${ev.desc}</div>
    <div class="ecn-meta">
      <span class="ecn-meta-item">📍 ${ev.location}</span>
      <span class="ecn-meta-item">👥 ${ev.volunteersNeeded} Volunteers Needed</span>
    </div>
    <div class="ecn-progress-wrap">
      <div class="ecn-progress-labels">
        <span class="ecn-raised-text" id="raised-text-${ev.id}">Raised ${formatINR(ev.raised)} / ${formatINR(ev.sponsorshipGoal)}</span>
        <span class="ecn-goal-text" id="pct-text-${ev.id}">${p}%</span>
      </div>
      <div class="ecn-progress-track">
        <div class="ecn-progress-fill" id="bar-${ev.id}" style="width:0%"></div>
      </div>
      ${fullyFundedBadge}
    </div>
    ${sponsorChips}
    <div class="ecn-actions">
      <button class="btn-sponsor" onclick="openSponsorChoice('${ev.id}')">💛 Sponsor Now</button>
      <button class="btn-volunteer" onclick="volunteerClick('${ev.id}', '${ev.name.replace(/'/g,"\\'")}')">🙋 Volunteer</button>
    </div>
  </div>`;
}

function renderAllSections() {
  Object.entries(eventsData).forEach(([sectionId, events]) => {
    const target = document.getElementById(`events-${sectionId}`);
    if (target) target.innerHTML = events.map(renderEventCard).join('');
  });
}

// Animate bars after render (needs a tiny delay for DOM paint)
function animateBarsForSection(sectionId) {
  const events = eventsData[sectionId];
  if (!events) return;
  setTimeout(() => {
    events.forEach(ev => {
      const bar = document.getElementById(`bar-${ev.id}`);
      if (bar) bar.style.width = pct(ev.raised, ev.sponsorshipGoal) + '%';
    });
  }, 80);
}

// ============================================================
// COMMUNITY ACCORDION
// ============================================================
document.querySelectorAll('.community-card').forEach(card => {
  card.querySelector('.community-header').addEventListener('click', () => {
    const wasActive = card.classList.contains('active');
    document.querySelectorAll('.community-card').forEach(c => c.classList.remove('active'));
    if (!wasActive) {
      card.classList.add('active');
      const sectionId = card.id;
      animateBarsForSection(sectionId);
    }
  });
});

// ============================================================
// MODAL HELPERS
// ============================================================
let currentEventId = null;
let isPublicSponsor = false;

function openModal(id) {
  document.getElementById(id).classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeModal(id) {
  document.getElementById(id).classList.remove('open');
  document.body.style.overflow = '';
}

// Close on overlay click
['sponsor-choice-modal', 'payment-modal', 'success-overlay'].forEach(id => {
  const el = document.getElementById(id);
  el.addEventListener('click', e => { if (e.target === el) closeModal(id); });
});

document.getElementById('close-choice-modal').addEventListener('click', () => closeModal('sponsor-choice-modal'));
document.getElementById('close-payment-modal').addEventListener('click', () => closeModal('payment-modal'));
document.getElementById('success-close').addEventListener('click', () => closeModal('success-overlay'));

// ============================================================
// SPONSOR CHOICE FLOW
// ============================================================
function openSponsorChoice(eventId) {
  currentEventId = eventId;
  const ev = allEvents[eventId];
  document.getElementById('choice-event-name').textContent = ev.name;
  openModal('sponsor-choice-modal');
}

document.getElementById('btn-sponsor-private').addEventListener('click', () => {
  isPublicSponsor = false;
  openPaymentModal();
});
document.getElementById('btn-sponsor-public').addEventListener('click', () => {
  isPublicSponsor = true;
  openPaymentModal();
});

function openPaymentModal() {
  closeModal('sponsor-choice-modal');
  const ev = allEvents[currentEventId];
  document.getElementById('pay-event-name').textContent = ev.name;
  document.getElementById('pay-goal-text').textContent =
    `${formatINR(ev.raised)} raised of ${formatINR(ev.sponsorshipGoal)} goal`;
  document.getElementById('pay-amount').value = '';
  document.getElementById('pay-name').value = '';
  document.getElementById('pay-upi').value = '';

  // Show/hide name field
  const nameWrap = document.getElementById('field-name-wrap');
  nameWrap.style.display = isPublicSponsor ? 'flex' : 'none';

  openModal('payment-modal');
}

// Razorpay tab switcher
document.querySelectorAll('.rzp-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.rzp-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    // Toggle UPI field
    const upiField = document.getElementById('upi-field');
    upiField.style.display = tab.id === 'tab-upi' ? 'flex' : 'none';
  });
});

// ============================================================
// PROCESS PAYMENT
// ============================================================
document.getElementById('rzp-pay-now').addEventListener('click', () => {
  const amountInput = document.getElementById('pay-amount');
  const nameInput = document.getElementById('pay-name');
  const amount = parseInt(amountInput.value);

  if (!amount || amount < 100) {
    amountInput.style.borderColor = '#ef4444';
    amountInput.focus();
    setTimeout(() => amountInput.style.borderColor = '', 1500);
    return;
  }
  if (isPublicSponsor && !nameInput.value.trim()) {
    nameInput.style.borderColor = '#ef4444';
    nameInput.focus();
    setTimeout(() => nameInput.style.borderColor = '', 1500);
    return;
  }

  const sponsorName = isPublicSponsor ? nameInput.value.trim() : null;

  // Simulate payment processing
  const payBtn = document.getElementById('rzp-pay-now');
  payBtn.textContent = '⏳ Processing...';
  payBtn.disabled = true;

  setTimeout(() => {
    payBtn.textContent = 'Pay Now 🔒';
    payBtn.disabled = false;
    closeModal('payment-modal');
    processPayment(currentEventId, amount, sponsorName);
  }, 1800);
});

// ============================================================
// UPDATE STATE + PROGRESS BAR
// ============================================================
function processPayment(eventId, amount, sponsorName) {
  const ev = allEvents[eventId];
  ev.raised = Math.min(ev.raised + amount, ev.sponsorshipGoal);

  // Send to backend API
  postSponsorBackend({
    event_id: eventId,
    sponsor_name: sponsorName || 'Anonymous Sponsor',
    amount: amount,
    is_public: !!sponsorName,
    payment_reference: 'pay_ref_' + Date.now()
  });

  // Update bar
  const bar = document.getElementById(`bar-${eventId}`);
  const raisedText = document.getElementById(`raised-text-${eventId}`);
  const pctText = document.getElementById(`pct-text-${eventId}`);

  if (bar) bar.style.width = pct(ev.raised, ev.sponsorshipGoal) + '%';
  if (raisedText) raisedText.textContent = `Raised ${formatINR(ev.raised)} / ${formatINR(ev.sponsorshipGoal)}`;
  if (pctText) pctText.textContent = pct(ev.raised, ev.sponsorshipGoal) + '%';

  // Add sponsor chip if public
  if (sponsorName) {
    ev.sponsors.push(sponsorName);
    const chipsList = document.getElementById(`chips-${eventId}`);
    if (chipsList) {
      // Remove "be the first" placeholder if present
      const placeholder = chipsList.querySelector('span[style]');
      if (placeholder) placeholder.remove();

      const chip = document.createElement('span');
      chip.className = 'sponsor-chip';
      chip.textContent = `⭐ ${sponsorName}`;
      chipsList.appendChild(chip);
    }
  }

  // Check full funding
  if (ev.raised >= ev.sponsorshipGoal) {
    const card = document.getElementById(`card-${eventId}`);
    const progressWrap = card && card.querySelector('.ecn-progress-wrap');
    if (progressWrap && !progressWrap.querySelector('.ecn-fully-funded')) {
      const badge = document.createElement('div');
      badge.className = 'ecn-fully-funded';
      badge.textContent = '✅ Fully Funded! Goal Achieved.';
      progressWrap.appendChild(badge);
    }
  }

  showSuccess(amount, sponsorName, ev.name);
}

// ============================================================
// SUCCESS SCREEN + CONFETTI
// ============================================================
function showSuccess(amount, sponsorName, eventName) {
  const msg = document.getElementById('success-msg');
  const badge = document.getElementById('success-badge');

  if (sponsorName) {
    msg.innerHTML = `<strong>${sponsorName}</strong>, your generous sponsorship of <strong>${formatINR(amount)}</strong> for <em>${eventName}</em> has been recorded. Pondicherry thanks you! 🙏`;
    badge.innerHTML = `
      <div class="success-chip">🌟 Public Sponsor</div>
      <div class="success-chip">💛 ${sponsorName}</div>
      <div class="success-chip">₹ ${formatINR(amount)}</div>`;
  } else {
    msg.innerHTML = `Your anonymous sponsorship of <strong>${formatINR(amount)}</strong> for <em>${eventName}</em> has been recorded. Your generosity makes a real difference! 🙏`;
    badge.innerHTML = `
      <div class="success-chip">🔒 Anonymous Sponsor</div>
      <div class="success-chip">💛 ${formatINR(amount)} Contributed</div>`;
  }

  launchConfetti();
  openModal('success-overlay');
}

function launchConfetti() {
  const container = document.getElementById('confetti-container');
  container.innerHTML = '';
  const colors = ['#fbbf24','#f59e0b','#fde68a','#3b82f6','#60a5fa','#4ade80','#f87171','#a78bfa'];
  for (let i = 0; i < 60; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    piece.style.cssText = `
      left: ${Math.random() * 100}%;
      top: -10px;
      background: ${colors[Math.floor(Math.random() * colors.length)]};
      width: ${4 + Math.random() * 8}px;
      height: ${4 + Math.random() * 8}px;
      border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
      animation-duration: ${1.5 + Math.random() * 2}s;
      animation-delay: ${Math.random() * 0.8}s;`;
    container.appendChild(piece);
  }
}

// ============================================================
// VOLUNTEER PLACEHOLDER — routes to portal (or login first)
// ============================================================
function volunteerClick(eventId, eventName) {
  const user = getSession();
  if (user) {
    // Already logged in — go to portal filtered to the right section
    const sectionMap = {
      cs: 'club-service', com: 'community-service', int: 'international-service', pd: 'professional-development'
    };
    const prefix = eventId.replace(/\d+$/, '');
    window.location.href = 'portal.html';
  } else {
    // Not logged in — send to login
    window.location.href = 'login.html';
  }
}

// ============================================================
// NAVBAR SCROLL
// ============================================================
const navbar = document.querySelector('.navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 50);
});

// ============================================================
// COUNTER ANIMATION
// ============================================================
function animateCounters() {
  document.querySelectorAll('.stat-number').forEach(el => {
    const target = parseInt(el.getAttribute('data-target'));
    const suffix = el.getAttribute('data-suffix') || '';
    const duration = 2000;
    const start = performance.now();
    function update(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target).toLocaleString('en-IN') + suffix;
      if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
  });
}

// ============================================================
// INTERSECTION OBSERVER — fade-ins + counters
// ============================================================
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      if (entry.target.classList.contains('stats-container')) animateCounters();
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));

// ============================================================
// INIT
// ============================================================
renderAllSections();

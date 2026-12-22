/* Rooman Sales CRM — product mock-ups.
   Everything here is FICTIONAL demonstration data rendered in the look of the real application. */
(function () {
  const RS = (window.RS = window.RS || {});

  /* ---------- tiny icon set (24px viewBox, stroke icons) ---------- */
  const PATH = {
    home: 'M3 11l9-8 9 8M5 10v10h14V10',
    cockpit: 'M4 18a8 8 0 1116 0M12 18l4-6',
    headset: 'M4 14v-2a8 8 0 0116 0v2M4 14h3v5H4zM17 14h3v5h-3z',
    reports: 'M5 20V10M12 20V4M19 20v-7',
    leads: 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21a7 7 0 0114 0M19 8v6M16 11h6',
    contacts: 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21a7 7 0 0114 0M17 4a3.5 3.5 0 010 7M22 21a6 6 0 00-4-5.6',
    accounts: 'M4 21V4h10v17M14 9h6v12M8 8h2M8 12h2M8 16h2',
    deals: 'M3 8h18v12H3zM8 8V5h8v3M3 13h18',
    calendar: 'M4 6h16v15H4zM8 3v5M16 3v5M4 11h16',
    tasks: 'M12 21a9 9 0 100-18 9 9 0 000 18zM8 12l3 3 5-6',
    meetings: 'M4 6h16v15H4zM8 3v5M16 3v5M4 11h16M8 15h3M14 15h2',
    calls: 'M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z',
    settings: 'M12 15a3 3 0 100-6 3 3 0 000 6zM19 12l2-1-1-3-2 .5-1.5-1.5.5-2-3-1-1 2h-2l-1-2-3 1 .5 2L6 8.500 4 8l-1 3 2 1v2l-2 1 1 3 2-.5L7.500 19l-.5 2 3 1 1-2h2l1 2 3-1-.5-2 1.500-1.500 2 .5 1-3-2-1z',
    sparkle: 'M12 3l1.8 5.2L19 10l-5.200 1.800L12 17l-1.800-5.200L5 10l5.200-1.800zM19 16l.8 2.200L22 19l-2.200.8L19 22l-.8-2.200L16 19l2.200-.8z',
    bell: 'M6 16V11a6 6 0 1112 0v5l2 2H4zM10 21h4',
    search: 'M11 18a7 7 0 100-14 7 7 0 000 14zM21 21l-5-5',
    bolt: 'M13 2L4 14h7l-1 8 9-12h-7z',
    mail: 'M3 5h18v14H3zM3 6l9 7 9-7',
    globe: 'M12 21a9 9 0 100-18 9 9 0 000 18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
    chat: 'M4 5h16v11H9l-5 4zM8 9h8M8 12h5',
    link: 'M10 14a4 4 0 005.700 0l3-3a4 4 0 00-5.700-5.700l-1 1M14 10a4 4 0 00-5.700 0l-3 3a4 4 0 005.700 5.700l1-1',
    check: 'M5 12l5 5 9-10',
    clock: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2',
    flag: 'M5 21V4M5 5h13l-2 4 2 4H5',
    warn: 'M12 3l10 18H2zM12 10v5M12 18h0',
    play: 'M7 4l13 8-13 8z',
    mic: 'M12 15a3 3 0 003-3V6a3 3 0 00-6 0v6a3 3 0 003 3zM6 11a6 6 0 0012 0M12 17v4',
    arrow: 'M5 12h14M13 6l6 6-6 6',
    plus: 'M12 5v14M5 12h14',
    filter: 'M3 4h18l-7 9v6l-4 2v-8z',
    upload: 'M12 16V4M7 9l5-5 5 5M4 20h16',
    user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0',
    cap: 'M2 9l10-5 10 5-10 5zM6 11v5c0 1.500 3 3 6 3s6-1.500 6-3v-5',
    target: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 16a4 4 0 100-8 4 4 0 000 8zM12 12h0',
    trend: 'M3 17l6-6 4 4 8-8M15 7h6v6',
    refresh: 'M20 11a8 8 0 00-14-4L4 9M4 4v5h5M4 13a8 8 0 0014 4l2-2M20 20v-5h-5',
    pause: 'M8 5v14M16 5v14',
    wa: 'M4 20l1.500-4.500A8 8 0 1112 20a8 8 0 01-3.500-.800zM9 9c0 3 3 6 6 6l1.500-1.500-2-1-1 .7a4 4 0 01-2-2l.7-1-1-2z'
  };
  const ic = (n, s = 14, sw = 1.8) =>
    `<svg class="ic" viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${PATH[n] || ''}"/></svg>`;
  RS.ic = ic;

  const pl = (c, t) => `<span class="pl pl-${c}">${t}</span>`;
  const av = (t, i = 0) => `<span class="av av${i % 5}">${t}</span>`;
  RS.pl = pl; RS.av = av;

  /* ---------- window chrome ---------- */
  const NAV = [
    ['home', 'Home'], ['cockpit', 'Cockpit'], ['headset', 'Live Calls', 'live'], ['reports', 'Reports'], null,
    ['leads', 'Leads'], ['contacts', 'Contacts'], ['accounts', 'Accounts'], ['deals', 'Deals'],
    ['calendar', 'Calendar'], ['tasks', 'Tasks'], ['meetings', 'Meetings'], ['calls', 'Calls']
  ];
  function sidebar(active) {
    return `<aside class="sb" aria-hidden="true"><span class="sb-ind"></span>${NAV.map(n => n === null
      ? `<div class="sb-org"><img src="assets/logos/Rooman_Shield_Icon_192px.png" alt="" width="22" height="22"><div><b>Demo CRM</b><small>Administrator</small></div></div>`
      : `<div class="sb-i${(n[2] || n[0]) === active ? ' on' : ''}" data-nav="${n[2] || n[0]}">${ic(n[0], 14)}<span>${n[1]}</span></div>`).join('')}</aside>`;
  }
  const topbar = () => `<div class="tb" aria-hidden="true"><div class="tb-s">${ic('search', 12)}<span>Search leads, contacts, accounts…</span></div><div class="tb-r"><span class="tb-ask">${ic('sparkle', 12)}Ask CRM</span><span class="tb-bell">${ic('bell', 14)}<i>9+</i></span><span class="tb-av">I</span></div></div>`;

  /** wrap content in a full application window. opts: {w,h,mw,mh,active,cls,noTb} */
  function win(content, o = {}) {
    return `<div class="win ${o.cls || ''}" data-w="${o.w || 860}" data-h="${o.h || 510}" data-mw="${o.mw || 480}" data-mh="${o.mh || 430}" data-active="${o.active || ''}">
      <div class="win-in">
        <div class="hd"><img src="assets/logos/Rooman_Shield_Icon_192px.png" alt="" width="20" height="20"><b>ROOMAN ONE</b><span class="hd-pill">Sales CRM ⌄</span><em class="hd-u"><i>FK</i>Faizan</em></div>
        ${sidebar(o.active)}
        <div class="mn">${topbar()}<div class="ct">${content}</div></div>
      </div></div>`;
  }
  RS.win = win;


  /* ================================================================
     WORKFLOW SCENES  (one consistent fictional customer: Priya Sharma)
     ================================================================ */
  const row = (id, i, name, sub, badge, cls = '') =>
    `<div class="lr ${cls}" data-row="${id}">${av(i, id.length)}<div class="lr-t"><b>${name}</b><small>${sub}</small></div>${badge}</div>`;

  RS.wfScenes = () => `
  <div class="sc sc-l12" data-sc="l12">
    <div class="l12">
      <div class="l12-l">
        <div class="cd pn-src">
          <h4>${ic('leads', 13)}Incoming enquiries</h4>
          <div class="src" data-src="web"><i class="src-i">${ic('globe', 15)}</i><div><b>Website form</b><small>Data Science · “Please call me about the weekend batch.”</small></div></div>
          <div class="src" data-src="wa"><i class="src-i wa">${ic('chat', 15)}</i><div><b>WhatsApp</b><small>“Is the Cloud Computing batch still open?”</small></div></div>
          <div class="src" data-src="em"><i class="src-i em">${ic('mail', 15)}</i><div><b>E-mail</b><small>“Could you share the course brochure?”</small></div></div>
        </div>
        <div class="cd pn-sig">
          <h4>${ic('bolt', 13)}Active now · buying signals</h4>
          <div class="sg" data-sg="1"><i class="sg-i">${ic('bolt', 13)}</i><div><b>Form submitted</b><small>Priya Sharma · 10:15 AM</small></div></div>
          <div class="sg" data-sg="2"><i class="sg-i">${ic('mail', 13)}</i><div><b>E-mail opened</b><small>Priya Sharma · 10:21 AM</small></div></div>
          <div class="sg" data-sg="3"><i class="sg-i">${ic('link', 13)}</i><div><b>E-mail link clicked</b><small>Priya Sharma · 10:24 AM</small></div></div>
          <div class="sg-done">${ic('bolt', 13)}<span>3 signals counted. Priya Sharma is now <u>Hot · 72</u> and moves to the top of Leads.</span></div>
        </div>
      </div>
      <div class="cd l12-r">
        <div class="ld-h"><div><b>Leads</b><small>Capture · Qualify · Convert</small></div><div class="ld-tabs"><span class="on">All leads</span><span>Nurturing</span><span>Junk</span></div></div>
        <div class="ld-list">
          <div class="slot s-r1"></div><div class="slot s-r3"></div>
          ${row('an', 'AI', 'Ananya Iyer', 'E-mail · Cloud Computing', pl('new', 'New'), 'r1')}
          ${row('ro', 'RV', 'Rohan Verma', 'WhatsApp · Cyber Security', pl('new', 'New'), 'r2')}
          ${row('vi', 'VR', 'Vikram Rao', 'Website · Full Stack', pl('warm', 'Warm'), 'r4')}
        </div>
      </div>
    </div>
  </div>

  <div class="sc sc-l3" data-sc="l3">
    <div class="l3">
      <div class="l3-h"><div class="slot s-hd"></div><div class="l3-act"><span class="btn-a">${ic('calls', 12)}Call</span><span class="btn-a ghost">${ic('chat', 12)}Message</span></div></div>
      <div class="l3-b">
        <div class="cd cv">
          <div class="cv-top"><span class="pl pl-ind">AI call</span><span class="pl pl-grey">Outbound</span><small>03:00</small><span class="pl pl-amber">interested</span><span class="pl pl-green">completed</span></div>
          <div class="wave" aria-hidden="true">${Array.from({ length: 34 }, (_, i) => `<i style="--h:${(22 + Math.abs(Math.sin(i * 1.7) * 62 + Math.cos(i * .6) * 16)).toFixed(0)}%"></i>`).join('')}</div>
          <div class="tr">
            <p class="b-ai"><em>Agent</em>Hi Priya, thanks for your enquiry about Data Science. Is now a good time?</p>
            <p class="b-cu"><em>Priya</em>Yes — I’d like to know about the weekend batch and fees.</p>
            <p class="b-ai"><em>Agent</em>I’ll send the brochure and set up a short walkthrough for you.</p>
          </div>
        </div>
        <div class="cd hist">
          <h4>${ic('clock', 13)}Interaction history</h4>
          <div class="hi" data-hi="1"><i></i><div><b>Form submitted</b><small>Website · 10:15 AM</small></div></div>
          <div class="hi" data-hi="2"><i></i><div><b>E-mail opened</b><small>10:21 AM</small></div></div>
          <div class="hi" data-hi="3"><i></i><div><b>E-mail link clicked</b><small>10:24 AM</small></div></div>
          <div class="hi" data-hi="4"><i class="on"></i><div><b>AI call · 03:00</b><small>Result: interested</small></div></div>
        </div>
      </div>
    </div>
  </div>

  <div class="sc sc-l4" data-sc="l4">
    <div class="l4">
      <div class="l4-l">
        <div class="cd tk-form">
          <h4>${ic('tasks', 13)}Create Task</h4>
          <div class="ff"><label>Subject</label><div class="fi"><span class="typed" data-text="Send brochure and fees to Priya"></span><u class="caret"></u></div></div>
          <div class="ff two"><div><label>Due date</label><div class="fi">Dec 22, 2026</div></div><div><label>Priority</label><div class="seg"><span>Low</span><span>Normal</span><span class="hi-p">High</span></div></div></div>
          <div class="ff two"><div><label>Related to</label><div class="slot s-rel"></div></div><div><label>Task owner</label><div class="fi">Arjun (sales rep)</div></div></div>
        </div>
        <div class="cd mt-form">
          <h4>${ic('meetings', 13)}Schedule Meeting</h4>
          <div class="mt-r"><b>Sales CRM walkthrough</b><span class="pl pl-blue">Online</span></div>
          <small>Dec 23, 2026 · 11:00 AM – 12:00 PM</small>
        </div>
      </div>
      <div class="cd cal">
        <div class="cal-h"><b>December 2026</b><span class="cal-lg"><i class="t">Tasks</i><i class="m">Meetings</i><i class="c">Calls</i></span></div>
        <div class="cal-g">
          ${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => `<div class="dh">${d}</div>`).join('')}
          ${[13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31].map(d => `<div class="dc${d === 21 ? ' today' : ''}" data-d="${d}"><span>${d}</span></div>`).join('')}
        </div>
      </div>
    </div>
  </div>

  <div class="sc sc-l56" data-sc="l56">
    <div class="l56">
      <div class="kb-top"><div><b>Deals</b><small>All deals</small></div><div class="kb-tools"><span class="btn-a ghost">${ic('trend', 12)}Forecast</span><span class="btn-a">${ic('plus', 12)}Create Deal</span></div></div>
      <div class="kb">
        ${[['Qualification', 3], ['Needs analysis / demo', 2], ['Proposal', 1], ['Closed won', 4]].map((c, i) => `
        <div class="kc" data-col="${i}"><div class="kc-h"><b>${c[0]}</b><span>${c[1]}</span></div>
          <div class="kc-b">
            ${i === 0 ? `<div class="slot s-k0"></div>` : ''}${i === 1 ? `<div class="slot s-k1"></div>` : ''}${i === 3 ? `<div class="slot s-k3"></div>` : ''}
            ${i === 0 ? dealCard('Neha Kulkarni', 'Full Stack', 78, '1 risk', 'ok') + dealCard('Sana Khan', 'Cloud Computing', 55, '3 risks', 'mid') : ''}
            ${i === 1 ? dealCard('Karan Mehta', 'Cyber Security', 41, '4 risks', 'bad') : ''}
            ${i === 2 ? dealCard('Rohan Verma', 'Cloud Computing', 83, '0 risks', 'ok') : ''}
            ${i === 3 ? dealCard('Vikram Rao', 'Full Stack', 92, 'Won', 'won') : ''}
          </div></div>`).join('')}
      </div>
      <div class="pop" data-pop><b>Deal health 64</b><ul><li>${ic('warn', 11)}No reply in 3 days</li><li>${ic('warn', 11)}No next step scheduled</li></ul></div>
    </div>
  </div>

  <div class="sc sc-l6" data-sc="l6">
    <div class="l6">
      <div class="l6-top"><div><b>Cockpit</b><small>The whole team · last 30 days</small></div><div class="rng"><span>7 days</span><span class="on">30 days</span><span>90 days</span></div></div>
      <div class="kp">
        <div class="kp-i"><small>Enquiries</small><b data-n="48">48</b></div>
        <div class="kp-i"><small>Contacted</small><b data-n="41">41</b><em>85%</em></div>
        <div class="kp-i"><small>Interested / demo</small><b data-n="19">19</b><em>40%</em></div>
        <div class="kp-i kp-en"><small>Enrolled</small><b data-n="8" data-from="7">7</b><em class="enp">15%</em><div class="slot s-en"></div></div>
      </div>
      <div class="l6-b">
        <div class="cd fun"><h4>${ic('target', 13)}Funnel</h4>
          ${[['Enquiries', 100, '48'], ['Contacted', 85, '41'], ['Interested / demo', 40, '19'], ['Enrolled', 16.7, '8']].map((f, i) => `<div class="fr"><span>${f[0]}</span><div class="fb"><i data-w="${f[1]}"></i></div><b>${f[2]}</b></div>`).join('')}
        </div>
        <div class="cd spd"><h4>${ic('clock', 13)}Speed to first contact</h4><div class="spd-n"><b>22</b><small>min median</small></div><div class="tgt"><i></i><span>Target 60 min</span></div><small class="il">Illustrative data</small></div>
      </div>
    </div>
  </div>`;

  function dealCard(n, c, h, r, s) {
    return `<div class="dc2 ${s}"><b>${n}</b><small>${c}</small><div class="dc2-f"><span class="hp hp-${s}">${s === 'won' ? '✓' : h}</span><em>${r}</em></div></div>`;
  }
  RS.dealCard = dealCard;

  RS.wfToken = () => `<div class="tok" id="wfTok">
      <span class="av av1">PS</span>
      <div class="tk-t"><b>Priya Sharma</b>
        <small class="tk-s s1">Website · Data Science</small><small class="tk-s s2">Form submitted · E-mail link clicked</small><small class="tk-s s3">AI call · interested</small><small class="tk-s s5">Data Science</small></div>
      <div class="tk-b"><span class="pl pl-new b1">New</span><span class="pl pl-hot b2">Hot · 72</span><span class="pl pl-ind b3">In conversation</span></div>
      <div class="tk-h"><span class="hp hp-mid">64</span><em>2 risks</em></div>
      <div class="tk-w">Closed won ✓</div>
    </div>`;

  /* ================================================================
     PROBLEM — scattered artefacts and the CRM they gather into
     ================================================================ */
  RS.problemCrm = () => win(`
    <div class="pc">
      <div class="pc-h"><div><b>Leads</b><small>Capture · Qualify · Convert</small></div><span class="btn-a">${ic('plus', 12)}Create Lead</span></div>
      <div class="pc-list">
        <div class="pc-r" data-pr="1">${av('PS', 1)}<div class="lr-t"><b>Priya Sharma</b><small>Website form · Data Science</small></div>${pl('new', 'New')}</div>
        <div class="pc-r" data-pr="2">${av('RV', 3)}<div class="lr-t"><b>Rohan Verma</b><small>WhatsApp · call back requested</small></div>${pl('hot', 'Hot')}</div>
        <div class="pc-r" data-pr="3">${av('AI', 2)}<div class="lr-t"><b>Ananya Iyer</b><small>E-mail · brochure request</small></div>${pl('new', 'New')}</div>
        <div class="pc-r" data-pr="4">${av('VR', 4)}<div class="lr-t"><b>Vikram Rao</b><small>Website · deal in discussion</small></div>${pl('warm', 'Warm')}</div>
      </div>
      <div class="pc-t">
        <div class="cd pc-k" data-pr="5"><small>Follow-ups today</small><b>4</b></div>
        <div class="cd pc-k" data-pr="6"><small>Deals needing attention</small><b>2</b></div>
        <div class="cd pc-k" data-pr="7"><small>First contact, median</small><b>22 min</b></div>
      </div>
    </div>`, { active: 'leads', w: 760, h: 470, mw: 440, mh: 380, cls: 'win-pc' });

  /* ================================================================
     FEATURES — one distinct composition per module
     ================================================================ */
  const F = (RS.features = {});

  F.home = () => `
  <div class="f-home">
    <div class="hm-k">
      ${[['leads', 'Total leads', 'This month', 64, '+9'], ['contacts', 'Contacts', 'Total contacts', 212, '+4'], ['deals', 'Pipeline value', 'Total deal value', '₹12.6L', '1 deal'], ['clock', 'Follow-ups', 'Contacts to follow up', 9, '']].map((k, i) => `<div class="cd hm-t"><span class="hm-ic i${i}">${ic(k[0], 14)}</span><em>${k[4]}</em><b data-n="${typeof k[3] === 'number' ? k[3] : ''}">${k[3]}</b><small>${k[1]}</small></div>`).join('')}
    </div>
    <div class="hm-m">
      <div class="cd hm-c"><h4>Leads &amp; Deals Trend</h4>
        <svg viewBox="0 0 300 110" preserveAspectRatio="none" class="area" aria-hidden="true"><defs><linearGradient id="hmg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#6366f1" stop-opacity=".28"/><stop offset="1" stop-color="#6366f1" stop-opacity="0"/></linearGradient></defs>
          <path class="a-fill" d="M0 108 C40 106 70 104 110 100 S170 60 215 24 S280 30 300 46 V110 H0Z" fill="url(#hmg)"/>
          <path class="a-line" d="M0 108 C40 106 70 104 110 100 S170 60 215 24 S280 30 300 46" fill="none" stroke="#4f46e5" stroke-width="2.4"/>
          <path class="a-line2" d="M0 109 C80 109 150 108 215 104 S280 90 300 84" fill="none" stroke="#22a06b" stroke-width="2.4"/></svg>
        <div class="axis"><span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dec</span></div></div>
      <div class="cd hm-d"><h4>Deals by Stage</h4>
        <svg viewBox="0 0 100 100" class="donut" aria-hidden="true"><circle cx="50" cy="50" r="34" fill="none" stroke="#eef0fb" stroke-width="15"/><circle class="d1" cx="50" cy="50" r="34" fill="none" stroke="#4f46e5" stroke-width="15" stroke-dasharray="0 214" transform="rotate(-90 50 50)"/><circle class="d2" cx="50" cy="50" r="34" fill="none" stroke="#f79923" stroke-width="15" stroke-dasharray="0 214" transform="rotate(-90 50 50)"/></svg>
        <small><i style="background:#4f46e5"></i>Needs analysis <i style="background:#f79923"></i>Proposal</small></div>
    </div>
    <div class="hm-b">
      <div class="cd hm-s"><h4>${ic('bolt', 13)}Active now · buying signals</h4>
        <div class="sn"><i>${ic('bolt', 12)}</i><div><b>Priya Sharma</b><small>Form submitted · Data Science</small></div><span class="pl pl-hot">72</span></div>
        <div class="sn"><i>${ic('link', 12)}</i><div><b>Karan Mehta</b><small>E-mail link clicked</small></div><span class="pl pl-warm">48</span></div>
        <div class="sn"><i>${ic('mail', 12)}</i><div><b>Neha Kulkarni</b><small>E-mail opened</small></div><span class="pl pl-new">31</span></div></div>
      <div class="cd hm-a"><h4>Recent Activities</h4>
        <div class="ra"><i></i><b>New lead added</b><small>1h ago</small></div><div class="ra"><i class="g"></i><b>Meeting scheduled</b><small>2h ago</small></div><div class="ra"><i class="o"></i><b>Task completed</b><small>3h ago</small></div></div>
    </div>
  </div>`;

  F.leads = () => `
  <div class="f-leads">
    <div class="ls-f cd">
      <h4>Search</h4><div class="ls-s">${ic('search', 12)}<span class="typed" data-text="priya"></span><u class="caret"></u></div>
      <h4>Filter by fields</h4><div class="ls-chips"><span>Source</span><span>Status</span><span>Course</span><span>Score</span><span>Owner</span></div>
      <div class="ls-adv">${ic('filter', 12)}Advanced Search</div>
      <div class="ls-pri"><span class="pl pl-hot">Hot</span><span class="pl pl-warm">Warm</span><span class="pl pl-new">New</span></div>
    </div>
    <div class="cd ls-m">
      <div class="ls-top"><div class="ls-tabs"><span class="on">All leads</span><span>Nurturing</span><span>Junk</span></div><div class="ls-btn"><a class="btn-a ghost" href="https://crm.rooman.net/" target="_blank" rel="noopener" aria-label="Import leads (opens the CRM in a new tab)">${ic('upload', 12)}Import</a><span class="btn-a">${ic('plus', 12)}Create Lead</span></div></div>
      <div class="ls-th"><span>Lead name</span><span>Mobile</span><span>Source</span><span>Status</span></div>
      ${[['PS', 'Priya Sharma', 'priya.sharma@example.com', '+91 98••• ••210', 'Website', pl('hot', 'Hot · 72'), 1], ['RV', 'Rohan Verma', 'rohan.v@example.com', '+91 97••• ••118', 'WhatsApp', pl('hot', 'Hot · 66'), 0], ['AI', 'Ananya Iyer', 'ananya.i@example.com', '+91 99••• ••402', 'E-mail', pl('new', 'New'), 0], ['VR', 'Vikram Rao', 'vikram.r@example.com', '—', 'Website', pl('warm', 'Warm'), 0], ['KM', 'Karan Mehta', 'karan.m@example.com', '+91 90••• ••773', 'E-mail', pl('warm', 'Warm'), 0], ['NK', 'Neha Kulkarni', '—', '+91 88••• ••051', 'WhatsApp', pl('new', 'New'), 0]].map((r, i) => `
      <div class="ls-r${r[6] ? ' match' : ''}" data-i="${i}">${av(r[0], i)}<div class="lr-t"><b>${r[1]}</b><small>${r[2]}</small></div><span class="ph">${r[3]}${ic('calls', 11)}</span><span class="src-t">${r[4]}</span>${r[5]}</div>`).join('')}
    </div>
    <div class="ls-float">${ic('check', 12)}Qualified · moved to Contacts</div>
  </div>`;

  F.contacts = () => `
  <div class="f-ca">
    <svg class="ca-line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M43 40 C 52 40 48 54 57 54" fill="none" stroke="#4f46e5" stroke-width="2" stroke-dasharray="4 5" vector-effect="non-scaling-stroke"/></svg>
    <div class="cd ca-c">
      <div class="ca-hd">${av('PS', 1)}<div><b>Priya Sharma</b><small>Contact</small></div>${pl('grey', 'Not Connected')}</div>
      <dl><dt>Email</dt><dd>priya.sharma@example.com</dd><dt>Mobile</dt><dd>+91 98••• ••210</dd><dt>Lead source</dt><dd>Website</dd><dt>Specific service</dt><dd>Data Science</dd><dt>Contact owner</dt><dd>Arjun N.</dd></dl>
    </div>
    <div class="cd ca-a">
      <div class="ca-hd"><span class="av ac">S</span><div><b>Sunrise Institute</b><small>Account · Individual</small></div>${pl('new', 'New')}</div>
      <dl><dt>Place</dt><dd>Bengaluru</dd><dt>Official email</dt><dd>admin@example.com</dd><dt>No. of students</dt><dd>1,200</dd><dt>Type of degree</dt><dd>B.Tech</dd><dt>Owner</dt><dd>Arjun N.</dd></dl>
    </div>
    <div class="ca-rel"><span class="cd">${ic('contacts', 12)}3 contacts</span><span class="cd">${ic('deals', 12)}1 deal</span><span class="cd">${ic('tasks', 12)}2 open tasks</span></div>
    <div class="ca-find cd">${ic('search', 12)}<span class="typed" data-text="Sunrise"></span><u class="caret"></u></div>
  </div>`;

  F.deals = () => `
  <div class="f-deals">
    <div class="dl-top"><div><b>All Deals</b><small>Sort · Created Time ↓</small></div><div class="kb-tools"><span class="btn-a ghost">${ic('trend', 12)}Forecast</span><span class="btn-a">Create Deal</span></div></div>
    <div class="cd dl-t">
      <div class="dl-th"><span>Deal name</span><span>Stage</span><span>Health</span><span>Owner</span></div>
      ${[['Data Science – Priya Sharma', 'Needs analysis / demo', 64, '2 risks', 'mid'], ['Cloud Computing – Rohan Verma', 'Proposal', 83, '0 risks', 'ok'], ['Cyber Security – Karan Mehta', 'Needs analysis / demo', 27, '4 risks', 'bad'], ['Full Stack – Neha Kulkarni', 'Qualification', 78, '1 risk', 'ok']].map((d, i) => `
      <div class="dl-r" data-i="${i}"><b>${d[0]}</b><span class="pl pl-ind">${d[1]}</span><span class="hl-w"><i class="hb hb-${d[4]}" style="--v:${d[2]}%"></i><span class="hp hp-${d[4]}">${d[2]}</span><em>${d[3]}</em></span><span class="ow">arjun@example.com</span></div>`).join('')}
    </div>
    <div class="dl-b">
      <div class="cd dl-fc"><h4>${ic('trend', 13)}Forecast</h4><div class="fc-bars">${[34, 52, 41, 68, 86].map((h, i) => `<i style="--h:${h}%"><u>${['Aug', 'Sep', 'Oct', 'Nov', 'Dec'][i]}</u></i>`).join('')}</div></div>
      <div class="cd dl-rk"><h4>${ic('warn', 13)}Needs attention</h4><div class="rk"><b>Cyber Security – Karan Mehta</b><ul><li>No activity for 9 days</li><li>No meeting scheduled</li><li>Close date passed</li><li>Contact not reached</li></ul></div></div>
    </div>
  </div>`;

  F.tasks = () => `
  <div class="f-tasks">
    <div class="cd tk-rail">
      <h4>Status</h4>
      <div class="rl on">All <b data-n="37">37</b></div><div class="rl">Not Started <b>37</b></div><div class="rl">In Progress <b>0</b></div><div class="rl cmp">Completed <b data-n="0">0</b></div>
      <h4>Priority</h4><div class="rl">High <b>37</b></div><div class="rl">Normal <b>0</b></div>
      <div class="rl od">${ic('warn', 11)}Overdue <b data-n="5" class="odn">5</b></div>
    </div>
    <div class="cd tk-l">
      <div class="tk-th"><span></span><span>Subject</span><span>Due</span><span>Status</span><span>Priority</span></div>
      <div class="tr-r new" data-new><i class="ck"></i><b>Send brochure and fees to Priya</b><span>Dec 22</span><span class="pl pl-grey">Not Started</span><span class="pl pl-high">High</span></div>
      ${[['Call Karan Mehta now — e-mail link clicked', 'Dec 21', 1], ['Respond to greeting and qualify inquiry type', 'Dec 21', 0], ['Engage Neha to understand her requirements', 'Dec 22', 0], ['Contact Rohan to confirm batch preference', 'Dec 22', 0]].map((t, i) => `
      <div class="tr-r${t[2] ? ' done-t' : ''}" data-i="${i}"><i class="ck"></i><b>${t[0]}</b><span>${t[1]}</span><span class="pl pl-grey st">Not Started</span><span class="pl pl-high">High</span></div>`).join('')}
    </div>
  </div>`;

  F.calendar = () => `
  <div class="f-cal">
    <div class="cd fc-m">
      <div class="cal-h"><b>December 2026</b><span class="cal-lg"><i class="t">Tasks 27</i><i class="m">Meetings 1</i><i class="c">Calls 1</i></span></div>
      <div class="cal-g big">
        ${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => `<div class="dh">${d}</div>`).join('')}
        ${Array.from({ length: 14 }, (_, i) => i + 13).map(d => `<div class="dc${d === 21 ? ' today' : ''}" data-d="${d}"><span>${d}</span></div>`).join('')}
      </div>
    </div>
    <div class="cd fc-d"><b>Tuesday 22 December</b><small>3 items</small>
      <div class="di t" data-di="1"><i></i><div><b>Send brochure and fees</b><small>Task · High priority</small></div></div>
      <div class="di c" data-di="2"><i></i><div><b>4:00 PM · Follow-up call</b><small>Priya Sharma</small></div></div>
      <div class="di m" data-di="3"><i></i><div><b>11:00 AM · CRM walkthrough</b><small>Meeting · Online</small></div></div>
    </div>
  </div>`;

  F.calls = () => `
  <div class="f-calls">
    <span class="ring">${ic('calls', 18)}</span>
    <div class="cd cl-l">
      <div class="cl-tabs"><span class="on">Calls</span><span>Recordings</span></div>
      <div class="cl-ty"><span class="on">All Types <b>3</b></span><span>Outbound <b>2</b></span><span>Inbound <b>1</b></span><span>Missed <b>0</b></span></div>
      <div class="cl-th"><span>Subject</span><span>Type</span><span>Duration</span><span>Result</span></div>
      ${[['Intro call – CRM walkthrough', 'Outbound', '03:00', 'interested', 'amber'], ['Callback: weekend batch', 'Inbound', '01:42', 'follow-up', 'blue'], ['Fee discussion', 'Outbound', '05:16', 'interested', 'amber']].map((c, i) => `
      <div class="cl-r" data-i="${i}"><b>${c[0]}</b><span class="pl pl-grey">${c[1]}</span><span class="mono">${c[2]}</span><span class="pl pl-${c[4]}">${c[3]}</span></div>`).join('')}
    </div>
    <div class="cd cl-p">
      <h4>${ic('mic', 13)}Recording</h4>
      <div class="cl-who">${av('PS', 1)}<div><b>Priya Sharma</b><small>Outbound · 03:00 · completed</small></div></div>
      <div class="pw" aria-hidden="true"><div class="pw-b">${Array.from({ length: 42 }, (_, i) => `<i style="--h:${(18 + Math.abs(Math.sin(i * 1.3) * 60 + Math.cos(i * .5) * 20)).toFixed(0)}%"></i>`).join('')}</div><u class="pw-h"></u></div>
      <div class="pw-c"><span class="pb">${ic('play', 12)}</span><small class="pt">00:00 / 03:00</small></div>
    </div>
  </div>`;

  F.live = () => `
  <div class="f-live">
    <div class="lv-top"><b>Live Calls</b><span class="lv-act"><i></i><em data-n="1">1</em> active</span><small>All calls in your organisation</small></div>
    <div class="lv-b">
      <div class="cd lv-l"><h4>Active calls <b>1</b></h4>
        <div class="lv-c on">${av('PS', 1)}<div><b>Priya Sharma</b><small>AI agent · <span class="lv-t">00:00</span></small></div><i class="lv-d"></i></div>
        <div class="lv-c dim"><span class="lv-ph">${ic('calls', 14)}</span><div><b>No other AI calls</b><small>in progress</small></div></div>
      </div>
      <div class="cd lv-r">
        <div class="lv-h"><div><b>Live transcript</b><small>Priya Sharma · Data Science</small></div><span class="btn-a li">${ic('headset', 12)}<em>Listen in</em></span></div>
        <div class="lv-w" aria-hidden="true">${Array.from({ length: 46 }, (_, i) => `<i style="--d:${(i % 9) * .09}s"></i>`).join('')}</div>
        <div class="lv-tr">
          <p class="b-ai"><em>Agent</em>Which batch suits you better — weekdays or weekends?</p>
          <p class="b-cu"><em>Priya</em>Weekends, as I work during the week.</p>
          <p class="b-ai"><em>Agent</em>Great. I’ll book a walkthrough and send the fee details.</p>
          <p class="b-cu"><em>Priya</em>That works. Thursday at 11?</p>
        </div>
      </div>
    </div>
  </div>`;

  const COK = {
    7: { e: 14, c: 12, i: 5, n: 2, m: 9, f: [100, 86, 36, 14] },
    30: { e: 48, c: 41, i: 19, n: 8, m: 22, f: [100, 85, 40, 17] },
    90: { e: 131, c: 117, i: 58, n: 21, m: 25, f: [100, 89, 44, 16] }
  };
  RS.cockpitData = COK;
  F.cockpit = () => `
  <div class="f-cock">
    <div class="cd-top"><div><b>Cockpit</b><small>The whole team</small></div><div class="rng" role="group" aria-label="Range"><span data-r="7">7 days</span><span class="on" data-r="30">30 days</span><span data-r="90">90 days</span></div></div>
    <div class="kp">
      <div class="kp-i"><small>Enquiries</small><b data-k="e">48</b></div>
      <div class="kp-i"><small>Contacted</small><b data-k="c">41</b></div>
      <div class="kp-i"><small>Interested / demo</small><b data-k="i">19</b></div>
      <div class="kp-i"><small>Enrolled</small><b data-k="n">8</b></div>
      <div class="kp-i"><small>First contact</small><b><span data-k="m">22</span><u>min</u></b></div>
    </div>
    <div class="ck-b">
      <div class="cd fun"><h4>${ic('target', 13)}Funnel</h4>${['Enquiries', 'Contacted', 'Interested / demo', 'Enrolled'].map((f, i) => `<div class="fr"><span>${f}</span><div class="fb"><i data-f="${i}"></i></div></div>`).join('')}</div>
      <div class="cd src-tb"><h4>Funnel by source</h4>
        <div class="st-th"><span>Source</span><span>Enq.</span><span>Enrolled</span></div>
        ${[['Website', 'ws'], ['WhatsApp', 'wa'], ['E-mail', 'em']].map((s, i) => `<div class="st-r"><span>${s[0]}</span><b data-s="${s[1]}">–</b><b data-s="${s[1]}n">–</b></div>`).join('')}
        <div class="sc-b"><h4>Score vs who enrolled</h4><div class="bands">${[['0–29', 12], ['30–49', 28], ['50–69', 64], ['70–100', 90]].map(b => `<div><i style="--h:${b[1]}%"></i><small>${b[0]}</small></div>`).join('')}</div></div>
      </div>
    </div>
  </div>`;

  /* ================================================================
     INTELLIGENCE cards
     ================================================================ */
  RS.ringSvg = () => `<svg viewBox="0 0 120 120" class="ring-s" aria-hidden="true"><circle cx="60" cy="60" r="50" fill="none" stroke="#ffffff1c" stroke-width="10"/><circle class="rg" cx="60" cy="60" r="50" fill="none" stroke="#f79923" stroke-width="10" stroke-linecap="round" stroke-dasharray="0 314" transform="rotate(-90 60 60)"/></svg>`;
})();

// App State
let competitions = [];
let activeCompetitionId = "";
let currentTab = "dashboard";

// Web Audio API Context for sound effects
let audioCtx = null;

// Initialize App
window.addEventListener("DOMContentLoaded", () => {
  loadState();
  initRouter();
  renderAll();
  lucide.createIcons();
});

// Load state from localStorage
function loadState() {
  const savedComps = localStorage.getItem("sahithyolsavam_competitions");
  if (savedComps) {
    try {
      competitions = JSON.parse(savedComps);
    } catch (e) {
      console.error("Error parsing localStorage data", e);
      competitions = [];
    }
  } else {
    // Seed with dummy data if empty for demonstration
    competitions = getSeedData();
    saveState();
  }

  const savedActiveId = localStorage.getItem("sahithyolsavam_active_id");
  if (savedActiveId && competitions.some(c => c.id === savedActiveId)) {
    activeCompetitionId = savedActiveId;
  } else if (competitions.length > 0) {
    activeCompetitionId = competitions[0].id;
  }
}

// Save state to localStorage
function saveState() {
  localStorage.setItem("sahithyolsavam_competitions", JSON.stringify(competitions));
  localStorage.setItem("sahithyolsavam_active_id", activeCompetitionId);
}

// Seed Data for demonstration
function getSeedData() {
  return [
    {
      id: "comp-1",
      name: "മാപ്പിളപ്പാട്ട് (High School)",
      contestantCount: 6,
      codes: ["A", "B", "C", "D", "E", "F"],
      contestants: [
        { id: "c-1", name: "ആദിൽ റഹ്മാൻ", code: "B" },
        { id: "c-2", name: "ഫാത്തിമ ഷെറിൻ", code: "D" },
        { id: "c-3", name: "മുഹമ്മദ് അഫ്സൽ", code: "" },
        { id: "c-4", name: "റിഫാ മറിയം", code: "" }
      ]
    },
    {
      id: "comp-2",
      name: "കഥാപ്രസംഗം (UP)",
      contestantCount: 5,
      codes: ["A", "B", "C", "D", "E"],
      contestants: [
        { id: "c-5", name: "ദേവിക പി.", code: "E" },
        { id: "c-6", name: "ഗൗതം കൃഷ്ണ", code: "" }
      ]
    }
  ];
}

// Router & Tab Switching
function initRouter() {
  // Default active tab styling
  updateTabUI();
}

function switchTab(tabId) {
  currentTab = tabId;
  
  // Hide all tabs, show selected
  document.querySelectorAll(".tab-content").forEach(tab => {
    tab.classList.remove("active");
  });
  
  const activeTabContent = document.getElementById(`tab-content-${tabId}`);
  if (activeTabContent) {
    activeTabContent.classList.add("active");
  }

  updateTabUI();
  renderTab(tabId);
}

function updateTabUI() {
  // Desktop Tabs Styling
  document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.classList.remove("border-brand-600", "text-brand-600");
    btn.classList.add("border-transparent", "text-slate-500");
  });
  
  const activeBtn = document.getElementById(`nav-btn-${currentTab}`);
  if (activeBtn) {
    activeBtn.classList.remove("border-transparent", "text-slate-500");
    activeBtn.classList.add("border-brand-600", "text-brand-600");
  }

  // Mobile Bottom Nav Styling
  document.querySelectorAll("nav button").forEach(btn => {
    btn.classList.remove("text-brand-600");
    btn.classList.add("text-slate-400");
  });

  const mobileActiveBtn = document.getElementById(`mobile-nav-btn-${currentTab}`);
  if (mobileActiveBtn) {
    mobileActiveBtn.classList.remove("text-slate-400");
    mobileActiveBtn.classList.add("text-brand-600");
  }
}

function renderTab(tabId) {
  if (tabId === "dashboard") {
    renderDashboard();
  } else if (tabId === "competitions") {
    renderCompetitions();
  } else if (tabId === "draw") {
    renderDrawTab();
  } else if (tabId === "event-details") {
    renderEventDetails();
  }
  // Trigger icon replacement
  lucide.createIcons();
}

function renderAll() {
  renderDashboard();
  renderCompetitions();
  renderDrawTab();
  renderEventDetails();
}

// Tab 1: Dashboard Rendering
function renderDashboard() {
  let totalEvents = competitions.length;
  let totalContestants = 0;
  let totalAssigned = 0;

  competitions.forEach(comp => {
    totalContestants += comp.contestants.length;
    totalAssigned += comp.contestants.filter(c => c.code !== "").length;
  });

  const ratio = totalContestants > 0 ? Math.round((totalAssigned / totalContestants) * 100) : 0;

  // Update DOM stats
  document.getElementById("stat-total-events").innerText = totalEvents;
  document.getElementById("stat-total-contestants").innerText = totalContestants;
  document.getElementById("stat-assigned-codes").innerText = totalAssigned;
  document.getElementById("stat-ratio").innerText = `${ratio}%`;

  // Update Overview list
  const overviewList = document.getElementById("overview-list");
  const emptyState = document.getElementById("overview-empty-state");

  if (totalEvents === 0) {
    overviewList.classList.add("hidden");
    emptyState.classList.remove("hidden");
  } else {
    overviewList.classList.remove("hidden");
    emptyState.classList.add("hidden");

    overviewList.innerHTML = "";
    competitions.slice(0, 6).forEach(comp => {
      const assigned = comp.contestants.filter(c => c.code !== "").length;
      const total = comp.contestants.length;
      const pct = total > 0 ? Math.round((assigned / total) * 100) : 0;

      const card = document.createElement("div");
      card.className = "bg-slate-50 hover:bg-blue-50/50 p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between transition-all cursor-pointer";
      card.onclick = () => {
        activeCompetitionId = comp.id;
        saveState();
        switchTab("event-details");
      };

      card.innerHTML = `
        <div class="space-y-1">
          <h4 class="font-ml font-bold text-slate-800 text-base truncate">${comp.name}</h4>
          <div class="text-xs text-slate-500 font-medium">
            <span>Code Pool: A to ${String.fromCharCode(64 + comp.contestantCount)}</span>
          </div>
        </div>
        <div class="mt-4 space-y-1.5">
          <div class="flex items-center justify-between text-xs font-semibold text-slate-700">
            <span>Assigned Codes</span>
            <span>${assigned} / ${total}</span>
          </div>
          <div class="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
            <div class="bg-brand-600 h-full rounded-full transition-all duration-500" style="width: ${pct}%"></div>
          </div>
        </div>
      `;
      overviewList.appendChild(card);
    });
  }
}

// Tab 2: Competitions List Rendering
function renderCompetitions() {
  const grid = document.getElementById("competitions-grid");
  const emptyState = document.getElementById("competitions-empty-state");
  const query = document.getElementById("competition-search").value.toLowerCase();

  const filtered = competitions.filter(c => c.name.toLowerCase().includes(query));

  if (filtered.length === 0) {
    grid.classList.add("hidden");
    emptyState.classList.remove("hidden");
  } else {
    grid.classList.remove("hidden");
    emptyState.classList.add("hidden");

    grid.innerHTML = "";
    filtered.forEach(comp => {
      const assigned = comp.contestants.filter(c => c.code !== "").length;
      const total = comp.contestants.length;

      const card = document.createElement("div");
      card.className = "bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow relative overflow-hidden group";

      card.innerHTML = `
        <div class="absolute top-0 left-0 w-2.5 h-full bg-brand-600"></div>
        <div class="pl-2 space-y-2">
          <div class="flex items-start justify-between gap-2">
            <h3 class="font-ml font-bold text-lg text-slate-800 leading-tight">${comp.name}</h3>
            <span class="bg-blue-50 text-brand-700 text-xs font-bold px-2.5 py-1 rounded-md uppercase whitespace-nowrap">
              Pool: A - ${String.fromCharCode(64 + comp.contestantCount)}
            </span>
          </div>
          <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 font-medium">
            <span class="flex items-center gap-1"><i data-lucide="users" class="w-3.5 h-3.5"></i> Max Contestants: ${comp.contestantCount}</span>
          </div>
        </div>

        <div class="pl-2 mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
          <div class="text-xs text-slate-500 font-semibold">
            Status: <span class="text-slate-800">${assigned} assigned</span>
          </div>
          <div class="flex items-center space-x-1.5">
            <button onclick="openCompetitionDetails('${comp.id}')" class="bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs px-3.5 py-2 rounded-lg transition-colors flex items-center gap-1">
              Manage <i data-lucide="arrow-right" class="w-3 h-3"></i>
            </button>
            <button onclick="openEditCompForm('${comp.id}', event)" class="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg transition-all" title="Edit Competition">
              <i data-lucide="edit-2" class="w-4 h-4"></i>
            </button>
            <button onclick="confirmDeleteCompetition('${comp.id}', event)" class="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all" title="Delete Competition">
              <i data-lucide="trash-2" class="w-4 h-4"></i>
            </button>
          </div>
        </div>
      `;
      grid.appendChild(card);
    });
  }
}

function filterCompetitions() {
  renderCompetitions();
}

// Tab 3: Spin & Draw Rendering
function renderDrawTab() {
  const compSelect = document.getElementById("draw-comp-select");
  
  // Populate competitions dropdown
  compSelect.innerHTML = "";
  if (competitions.length === 0) {
    compSelect.innerHTML = `<option value="">No competitions available</option>`;
    document.getElementById("draw-stage-active").classList.add("hidden");
    document.getElementById("draw-stage-reveal").classList.add("hidden");
    document.getElementById("draw-stage-inactive").classList.remove("hidden");
    return;
  }

  competitions.forEach(comp => {
    const opt = document.createElement("option");
    opt.value = comp.id;
    opt.innerText = comp.name;
    if (comp.id === activeCompetitionId) {
      opt.selected = true;
    }
    compSelect.appendChild(opt);
  });

  // Make sure correct contestants are loaded
  onDrawCompetitionChange();
}

function onDrawCompetitionChange() {
  const compSelect = document.getElementById("draw-comp-select");
  const selectedId = compSelect.value;
  if (!selectedId) return;

  activeCompetitionId = selectedId;
  saveState();

  const comp = competitions.find(c => c.id === selectedId);
  const contestantSelect = document.getElementById("draw-contestant-select");
  
  contestantSelect.innerHTML = "";

  // Get contestants with no code assigned
  const unassignedContestants = comp.contestants.filter(c => c.code === "");

  if (unassignedContestants.length === 0) {
    const opt = document.createElement("option");
    opt.value = "";
    opt.innerText = "No unassigned contestants";
    contestantSelect.appendChild(opt);
  } else {
    unassignedContestants.forEach(c => {
      const opt = document.createElement("option");
      opt.value = c.id;
      opt.innerText = c.name;
      contestantSelect.appendChild(opt);
    });
  }

  // Clear direct text inputs
  document.getElementById("draw-manual-name").value = "";

  // Reset drawing states
  resetDrawStage();
}

function resetDrawStage() {
  document.getElementById("draw-stage-inactive").classList.add("hidden");
  document.getElementById("draw-stage-reveal").classList.add("hidden");
  
  const stageActive = document.getElementById("draw-stage-active");
  stageActive.classList.remove("hidden");

  // Re-enable spin button
  const spinBtn = document.getElementById("spin-btn");
  spinBtn.disabled = false;
  spinBtn.innerHTML = `<i data-lucide="refresh-cw" class="w-5 h-5 animate-spin-slow"></i> SPIN TO DRAW`;

  // Get active contestant name
  let name = "";
  const manualName = document.getElementById("draw-manual-name").value.trim();
  const selectVal = document.getElementById("draw-contestant-select").value;

  if (manualName) {
    name = manualName;
  } else if (selectVal) {
    const comp = competitions.find(c => c.id === activeCompetitionId);
    const contestant = comp.contestants.find(c => c.id === selectVal);
    name = contestant ? contestant.name : "N/A";
  } else {
    name = "No selection";
    spinBtn.disabled = true;
  }

  document.getElementById("draw-target-display").innerText = name;

  // Reset Reel UI
  const reel = document.getElementById("spinner-reel");
  reel.style.transition = "none";
  reel.style.transform = "translateY(0)";
  reel.innerHTML = `<div class="spinner-item">???</div>`;
  
  const spinnerBox = document.getElementById("spinner-box");
  spinnerBox.classList.remove("spinner-spinning");

  // Reset Card State
  document.getElementById("reveal-card").classList.remove("flipped");

  // Repopulate dropdowns in case someone was added
  lucide.createIcons();
}

// Alternate direct typing drawing trigger
document.getElementById("draw-manual-name").addEventListener("input", (e) => {
  const val = e.target.value.trim();
  const spinBtn = document.getElementById("spin-btn");
  if (val) {
    document.getElementById("draw-target-display").innerText = val;
    spinBtn.disabled = false;
  } else {
    onDrawCompetitionChange();
  }
});


// Tab 4: Active Competition Details View
function renderEventDetails() {
  const select = document.getElementById("event-detail-select");
  select.innerHTML = "";

  if (competitions.length === 0) {
    select.innerHTML = `<option value="">No competitions created</option>`;
    document.getElementById("detail-view-loaded").classList.add("hidden");
    document.getElementById("detail-view-empty-state").classList.remove("hidden");
    document.getElementById("active-event-controls").classList.add("hidden");
    return;
  }

  competitions.forEach(comp => {
    const opt = document.createElement("option");
    opt.value = comp.id;
    opt.innerText = comp.name;
    if (comp.id === activeCompetitionId) {
      opt.selected = true;
    }
    select.appendChild(opt);
  });

  onDetailCompetitionChange();
}

function onDetailCompetitionChange() {
  const select = document.getElementById("event-detail-select");
  const selectedId = select.value;
  if (!selectedId) return;

  activeCompetitionId = selectedId;
  saveState();

  const comp = competitions.find(c => c.id === selectedId);
  if (!comp) return;

  document.getElementById("detail-view-loaded").classList.remove("hidden");
  document.getElementById("detail-view-empty-state").classList.add("hidden");
  document.getElementById("active-event-controls").classList.remove("hidden");

  // Render Table of Contestants
  const tbody = document.getElementById("contestants-table-body");
  tbody.innerHTML = "";
  const emptyTable = document.getElementById("table-empty-state");

  if (comp.contestants.length === 0) {
    emptyTable.classList.remove("hidden");
  } else {
    emptyTable.classList.add("hidden");

    comp.contestants.forEach((cont, index) => {
      const tr = document.createElement("tr");
      tr.className = "hover:bg-slate-50 transition-colors";
      
      const hasCode = cont.code !== "";
      const codeBadge = hasCode 
        ? `<span class="bg-blue-600 text-white font-bold px-3 py-1 rounded-lg shadow-sm">${cont.code}</span>`
        : `<button onclick="drawCodeForContestant('${cont.id}')" class="bg-brand-50 hover:bg-brand-100 text-brand-700 font-semibold px-3 py-1 rounded-lg border border-brand-200 text-xs transition-all flex items-center gap-1 mx-auto">
            <i data-lucide="dices" class="w-3.5 h-3.5"></i> Draw Code
           </button>`;

      tr.innerHTML = `
        <td class="py-4 px-6 text-center text-slate-400 font-medium">${index + 1}</td>
        <td class="py-4 px-6">
          <input type="text" value="${cont.name}" onchange="updateContestantName('${cont.id}', this.value)" class="bg-transparent hover:bg-white focus:bg-white focus:ring-1 focus:ring-brand-500 rounded px-2 py-1 w-full text-slate-800 font-medium border-0 focus:outline-none transition-all">
        </td>
        <td class="py-4 px-6 text-center font-mono">${codeBadge}</td>
        <td class="py-4 px-6 text-center">
          <div class="flex items-center justify-center space-x-1.5">
            ${hasCode ? `
              <button onclick="unassignCode('${cont.id}')" class="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-all" title="Unassign Code">
                <i data-lucide="unlock" class="w-4 h-4"></i>
              </button>
            ` : ""}
            <button onclick="deleteContestant('${cont.id}')" class="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all" title="Delete Contestant">
              <i data-lucide="user-minus" class="w-4 h-4"></i>
            </button>
          </div>
        </td>
      `;
      tbody.appendChild(tr);
    });
  }

  // Update Summary Counts
  const assignedCount = comp.contestants.filter(c => c.code !== "").length;
  document.getElementById("contestant-count-summary").innerText = `Total Contestants: ${comp.contestants.length} / Max: ${comp.contestantCount}`;
  document.getElementById("assignment-count-summary").innerText = `${assignedCount} Assigned`;

  // Render Code Pool Grid
  const poolGrid = document.getElementById("code-pool-grid");
  poolGrid.innerHTML = "";
  
  comp.codes.forEach(code => {
    const assignedUser = comp.contestants.find(c => c.code === code);
    const badge = document.createElement("span");
    
    if (assignedUser) {
      badge.className = "bg-blue-600 text-white border border-blue-700 font-bold px-3 py-1.5 rounded-lg text-xs cursor-pointer shadow-sm relative group";
      badge.innerText = code;
      badge.title = `Assigned to: ${assignedUser.name}`;
      
      // Dynamic tooltip on hover
      const tooltip = document.createElement("span");
      tooltip.className = "absolute bottom-full left-1/2 transform -translate-x-1/2 bg-slate-900 text-white text-[10px] py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none mb-1.5 whitespace-nowrap z-30 font-ml";
      tooltip.innerText = assignedUser.name;
      badge.appendChild(tooltip);
    } else {
      badge.className = "bg-slate-50 text-slate-400 border border-slate-200 border-dashed font-bold px-3 py-1.5 rounded-lg text-xs";
      badge.innerText = code;
    }
    poolGrid.appendChild(badge);
  });

  lucide.createIcons();
}

function openCompetitionDetails(id) {
  activeCompetitionId = id;
  saveState();
  switchTab("event-details");
}

// Initialize Web Audio context on user gesture
function initAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
}

// play tick click sound
function playTick(freq = 600, duration = 0.04) {
  const toggle = document.getElementById("draw-sound-toggle");
  if (!toggle || !toggle.checked) return;
  initAudio();
  if (!audioCtx) return;

  try {
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gainNode.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    
    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (e) {
    console.error("Audio error", e);
  }
}

// play winning fanfare chime
function playChime() {
  const toggle = document.getElementById("draw-sound-toggle");
  if (!toggle || !toggle.checked) return;
  initAudio();
  if (!audioCtx) return;

  try {
    const now = audioCtx.currentTime;
    
    // Play a sequence of beautiful ascending notes (arpeggio)
    const playNote = (freq, time, dur) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, time);
      gain.gain.setValueAtTime(0.12, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(time);
      osc.stop(time + dur);
    };

    // Major Triad: C5 (523.25 Hz), E5 (659.25 Hz), G5 (783.99 Hz), C6 (1046.50 Hz)
    playNote(523.25, now, 0.4);
    playNote(659.25, now + 0.1, 0.4);
    playNote(783.99, now + 0.2, 0.4);
    playNote(1046.50, now + 0.3, 0.8);
  } catch (e) {
    console.error("Fanfare chime error", e);
  }
}

// SPINNER LOGIC: Decelerating vertical scroll
function startSpinning() {
  initAudio();
  const comp = competitions.find(c => c.id === activeCompetitionId);
  if (!comp) return;

  // Identify who we are drawing for
  let contestantId = "";
  let contestantName = "";
  let isNewContestant = false;

  const manualName = document.getElementById("draw-manual-name").value.trim();
  const selectVal = document.getElementById("draw-contestant-select").value;

  if (manualName) {
    contestantName = manualName;
    isNewContestant = true;
    
    // Check if max contestant limit reached
    if (comp.contestants.length >= comp.contestantCount) {
      alert(`Cannot add new contestant. This competition has a limit of ${comp.contestantCount} contestants.`);
      return;
    }
  } else if (selectVal) {
    const contestant = comp.contestants.find(c => c.id === selectVal);
    if (contestant) {
      contestantId = contestant.id;
      contestantName = contestant.name;
    }
  }

  if (!contestantName) {
    alert("Please select or enter a contestant name.");
    return;
  }

  // Get available unassigned codes
  const assignedCodes = comp.contestants.map(c => c.code).filter(c => c !== "");
  const unassignedCodes = comp.codes.filter(c => !assignedCodes.includes(c));

  if (unassignedCodes.length === 0) {
    alert("All codes for this event are already assigned! Increase the number of contestants in Event Settings to add more.");
    return;
  }

  // Select winning code randomly
  const winningIndex = Math.floor(Math.random() * unassignedCodes.length);
  const winningCode = unassignedCodes[winningIndex];

  // Disable button
  const spinBtn = document.getElementById("spin-btn");
  spinBtn.disabled = true;
  spinBtn.innerHTML = `<i data-lucide="loader" class="w-5 h-5 animate-spin"></i> DRAWING...`;

  // Start visual wheel spin
  const spinnerBox = document.getElementById("spinner-box");
  spinnerBox.classList.add("spinner-spinning");

  // Create Reel items
  // We'll stack a scroll of 35 codes, concluding with the winning code
  const reel = document.getElementById("spinner-reel");
  reel.innerHTML = "";

  const totalItems = 35;
  const reelCodes = [];
  
  // Fill with random codes from the full range A to O for realistic visual wheel scrolling
  for (let i = 0; i < totalItems - 1; i++) {
    const randCode = ALLOWED_LETTERS[Math.floor(Math.random() * ALLOWED_LETTERS.length)];
    reelCodes.push(randCode);
  }
  // Make sure the last item is the winner
  reelCodes.push(winningCode);

  // Append items to DOM
  reelCodes.forEach(code => {
    const item = document.createElement("div");
    item.className = "spinner-item";
    item.innerText = code;
    reel.appendChild(item);
  });

  // Set initial position
  reel.style.transition = "none";
  reel.style.transform = "translateY(0)";

  // Force reflow
  reel.offsetHeight;

  // Apply smooth transition deceleration (cubic-bezier)
  const durationMs = 3800; // 3.8 seconds
  reel.style.transition = `transform ${durationMs}ms cubic-bezier(0.12, 0.85, 0.2, 1.0)`;
  
  // Translate up to show the winning code (centered in the box)
  const itemHeight = 120; // px
  reel.style.transform = `translateY(-${(totalItems - 1) * itemHeight}px)`;

  // Trigger click ticks matching the scrolling speed deceleration
  let currentTickIndex = 0;
  
  // Decelerating ticks timer
  const playTickDecelerating = (step) => {
    if (step >= totalItems) return;
    
    playTick(500 + (step * 8), 0.03);
    
    // Map tick index to dynamic curve
    // The delay between ticks scales up as the reel slows down
    currentTickIndex++;
    const progress = currentTickIndex / totalItems;
    const nextDelay = 30 + Math.pow(progress, 3.5) * 500; // decelerating exponential delay
    
    setTimeout(() => {
      playTickDecelerating(currentTickIndex);
    }, nextDelay);
  };
  
  // Start the sound ticks
  playTickDecelerating(0);

  // Trigger mobile vibration if supported
  if ("vibrate" in navigator) {
    navigator.vibrate([100, 50, 100]);
  }

  // Animation end reveal
  setTimeout(() => {
    // Highlight winning item in reel
    const lastItem = reel.lastElementChild;
    if (lastItem) lastItem.classList.add("active");

    // Confetti!
    confetti({
      particleCount: 120,
      spread: 70,
      origin: { y: 0.6 }
    });

    playChime();
    
    // Save assignment
    if (isNewContestant) {
      const newId = "c-" + Date.now();
      comp.contestants.push({
        id: newId,
        name: contestantName,
        code: winningCode
      });
      contestantId = newId;
    } else {
      const targetUser = comp.contestants.find(c => c.id === contestantId);
      if (targetUser) {
        targetUser.code = winningCode;
      }
    }
    
    saveState();
    renderAll();

    // Show reveal stage after slight pause
    setTimeout(() => {
      showRevealStage(winningCode, contestantName, comp.name);
    }, 800);

  }, durationMs + 200);
}

// Reveal Winning Card Zone
function showRevealStage(code, contestantName, eventName) {
  document.getElementById("draw-stage-active").classList.add("hidden");
  const stageReveal = document.getElementById("draw-stage-reveal");
  stageReveal.classList.remove("hidden");

  // Load results into card
  document.getElementById("reveal-code-text").innerText = code;
  document.getElementById("reveal-contestant-name").innerText = contestantName;
  document.getElementById("reveal-card-event-name").innerText = eventName;

  // Auto flip card back to show winner details
  setTimeout(() => {
    document.getElementById("reveal-card").classList.add("flipped");
  }, 300);
}

function toggleCardFlip() {
  document.getElementById("reveal-card").classList.toggle("flipped");
}

function drawCodeForContestant(cid) {
  // Jump to draw tab and auto-select contestant
  switchTab("draw");
  
  const select = document.getElementById("draw-contestant-select");
  select.value = cid;
  
  // Clear direct typing input
  document.getElementById("draw-manual-name").value = "";
  
  resetDrawStage();
}

// Competition CRUD Operations
function openAddCompetitionModal() {
  document.getElementById("competition-modal-title").innerText = "പുതിയ മത്സരം സൃഷ്ടിക്കുക (Create Competition)";
  document.getElementById("modal-comp-id").value = "";
  document.getElementById("modal-comp-name").value = "";
  document.getElementById("modal-comp-contestants").value = "";

  const modal = document.getElementById("competition-modal");
  modal.classList.remove("hidden");
  modal.classList.add("flex");
}

function openEditCompForm(id, event) {
  if (event) event.stopPropagation();
  
  const comp = competitions.find(c => c.id === id);
  if (!comp) return;

  document.getElementById("competition-modal-title").innerText = "മത്സര വിവരങ്ങൾ മാറ്റുക (Edit Competition)";
  document.getElementById("modal-comp-id").value = comp.id;
  document.getElementById("modal-comp-name").value = comp.name;
  document.getElementById("modal-comp-contestants").value = comp.contestantCount;

  const modal = document.getElementById("competition-modal");
  modal.classList.remove("hidden");
  modal.classList.add("flex");
}

function openEditCompetitionModal() {
  openEditCompForm(activeCompetitionId);
}

function closeCompetitionModal() {
  const modal = document.getElementById("competition-modal");
  modal.classList.add("hidden");
  modal.classList.remove("flex");
}

function saveCompetition(e) {
  e.preventDefault();

  const id = document.getElementById("modal-comp-id").value;
  const name = document.getElementById("modal-comp-name").value.trim();
  const contestantsCount = parseInt(document.getElementById("modal-comp-contestants").value);

  if (id) {
    // Edit existing
    const compIndex = competitions.findIndex(c => c.id === id);
    if (compIndex > -1) {
      const comp = competitions[compIndex];
      
      // Check if decreasing limit below currently active contestants list
      if (contestantsCount < comp.contestants.length) {
        alert(`Cannot set contestant limit to ${contestantsCount}. You already have ${comp.contestants.length} participants registered in this event. Remove participants first.`);
        return;
      }

      // Check if code pool needs regeneration / enlargement
      let newCodes = comp.codes;
      
      // If contestantCount expanded/shrunk, regenerate pool safely
      if (comp.contestantCount !== contestantsCount) {
        const confirmRegen = confirm("You changed the contestant limits. This will regenerate the code pool. Unassigned codes will be deleted. Do you want to proceed?");
        if (!confirmRegen) return;

        // Generate full new list of codes
        newCodes = generateCodePool(contestantsCount);
        
        // Retain current assignments if they fit in the new pool size
        comp.contestants.forEach(c => {
          if (c.code !== "") {
            // If the code is not in the newly generated pool, clear it so they can redraw
            if (!newCodes.includes(c.code)) {
              c.code = ""; // reset invalid code
            }
          }
        });
      }

      comp.name = name;
      comp.contestantCount = contestantsCount;
      comp.codes = newCodes;

      activeCompetitionId = comp.id;
    }
  } else {
    // Add new
    const newId = `comp-${Date.now()}`;
    const generatedCodes = generateCodePool(contestantsCount);

    const newComp = {
      id: newId,
      name: name,
      contestantCount: contestantsCount,
      codes: generatedCodes,
      contestants: []
    };

    competitions.push(newComp);
    activeCompetitionId = newId;
  }

  saveState();
  closeCompetitionModal();
  renderAll();
}

function confirmDeleteCompetition(id, event) {
  if (event) event.stopPropagation();
  
  const comp = competitions.find(c => c.id === id);
  if (!comp) return;

  const confirmDel = confirm(`Are you sure you want to delete the competition "${comp.name}"? This cannot be undone and will delete all contestant mappings.`);
  if (confirmDel) {
    competitions = competitions.filter(c => c.id !== id);
    if (activeCompetitionId === id) {
      activeCompetitionId = competitions.length > 0 ? competitions[0].id : "";
    }
    saveState();
    renderAll();
  }
}

function deleteActiveCompetition() {
  confirmDeleteCompetition(activeCompetitionId);
}

// Contestant Actions
function addNewContestant() {
  const nameInput = document.getElementById("new-contestant-name");
  const name = nameInput.value.trim();
  if (!name) return;

  const comp = competitions.find(c => c.id === activeCompetitionId);
  if (!comp) return;

  if (comp.contestants.length >= comp.contestantCount) {
    alert(`Contestant limit reached. This competition only allows up to ${comp.contestantCount} contestants. You can increase the limit by clicking "Edit Details".`);
    return;
  }

  comp.contestants.push({
    id: "c-" + Date.now(),
    name: name,
    code: ""
  });

  saveState();
  nameInput.value = "";
  renderAll();
}

function updateContestantName(cid, newName) {
  const comp = competitions.find(c => c.id === activeCompetitionId);
  if (!comp) return;

  const cont = comp.contestants.find(c => c.id === cid);
  if (cont) {
    cont.name = newName.trim();
    saveState();
    renderDashboard(); // refresh stats in case dashboard open
  }
}

function deleteContestant(cid) {
  const comp = competitions.find(c => c.id === activeCompetitionId);
  if (!comp) return;

  comp.contestants = comp.contestants.filter(c => c.id !== cid);
  saveState();
  renderAll();
}

function unassignCode(cid) {
  const comp = competitions.find(c => c.id === activeCompetitionId);
  if (!comp) return;

  const cont = comp.contestants.find(c => c.id === cid);
  if (cont) {
    const confirmReset = confirm(`Are you sure you want to clear the code assignment for "${cont.name}"? They will have to draw a new code.`);
    if (confirmReset) {
      cont.code = "";
      saveState();
      renderAll();
    }
  }
}

function clearAllAssignments() {
  const comp = competitions.find(c => c.id === activeCompetitionId);
  if (!comp) return;

  const confirmClear = confirm(`Are you sure you want to reset all assigned codes for "${comp.name}"? All participants will lose their codes.`);
  if (confirmClear) {
    comp.contestants.forEach(c => c.code = "");
    saveState();
    renderAll();
  }
}

// Bulk Import Handlers
function openBulkImportModal() {
  document.getElementById("bulk-import-names").value = "";
  const modal = document.getElementById("bulk-import-modal");
  modal.classList.remove("hidden");
  modal.classList.add("flex");
}

function closeBulkImportModal() {
  const modal = document.getElementById("bulk-import-modal");
  modal.classList.add("hidden");
  modal.classList.remove("flex");
}

function saveBulkImport() {
  const comp = competitions.find(c => c.id === activeCompetitionId);
  if (!comp) return;

  const textArea = document.getElementById("bulk-import-names");
  const lines = textArea.value.split("\n");
  const newNames = lines.map(line => line.trim()).filter(line => line !== "");

  if (newNames.length === 0) {
    alert("Please enter at least one name.");
    return;
  }

  const availableSlots = comp.contestantCount - comp.contestants.length;
  if (availableSlots <= 0) {
    alert("No slots available. Increase the contestant limit first.");
    return;
  }

  const namesToAdd = newNames.slice(0, availableSlots);

  namesToAdd.forEach(name => {
    comp.contestants.push({
      id: "c-" + Date.now() + Math.random().toString(36).substr(2, 4),
      name: name,
      code: ""
    });
  });

  saveState();
  closeBulkImportModal();
  renderAll();
  
  if (newNames.length > availableSlots) {
    alert(`Imported ${namesToAdd.length} contestants. ${newNames.length - availableSlots} names were truncated because the contestant limit (${comp.contestantCount}) was reached.`);
  }
}

// Allowed letters for school code system
const ALLOWED_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O'];

// Code Generator Logic
function generateCodePool(count) {
  const limit = Math.min(count, 15);
  return ALLOWED_LETTERS.slice(0, limit);
}

// EXPORT FUNCTIONS

// Export CSV
function exportToCSV() {
  const comp = competitions.find(c => c.id === activeCompetitionId);
  if (!comp) return;

  let csvContent = "data:text/csv;charset=utf-8,";
  csvContent += "Sl.No,Contestant Name,Assigned Code\n";

  comp.contestants.forEach((c, index) => {
    csvContent += `${index + 1},"${c.name.replace(/"/g, '""')}",${c.code || "Unassigned"}\n`;
  });

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `${comp.name.replace(/\s+/g, "_")}_contestants.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// Export Excel (uses SheetJS XLSX)
function exportToExcel() {
  const comp = competitions.find(c => c.id === activeCompetitionId);
  if (!comp) return;

  const data = comp.contestants.map((c, idx) => ({
    "Sl.No": idx + 1,
    "Contestant Name": c.name,
    "Assigned Code": c.code || "Unassigned"
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Contestants");

  // Style columns width
  const wscols = [
    {wch: 8},
    {wch: 35},
    {wch: 18}
  ];
  worksheet["!cols"] = wscols;

  XLSX.writeFile(workbook, `${comp.name.replace(/\s+/g, "_")}_contestants.xlsx`);
}

// Print Stylesheet PDF generator using window.print()
// Native printing is bulletproof for rendering complex Malayalam fonts!
function exportToPDF() {
  const comp = competitions.find(c => c.id === activeCompetitionId);
  if (!comp) return;

  // Render a print report page inside the print area
  const printArea = document.getElementById("print-area");
  printArea.innerHTML = `
    <div class="p-8 space-y-6">
      <div class="text-center border-b-2 border-slate-900 pb-4">
        <span class="text-sm font-bold uppercase tracking-wider text-slate-500">Tirur Division Sahithyolsavam</span>
        <h1 class="text-2xl font-bold font-ml text-slate-900">തിരൂർ ഡിവിഷൻ സാഹിത്യോത്സവം</h1>
        <h2 class="text-lg font-bold text-slate-700 font-ml mt-1">${comp.name} - മത്സര നറുക്കെടുപ്പ് കോഡുകൾ</h2>
      </div>

      <table class="w-full border-collapse border border-slate-300 mt-6">
        <thead>
          <tr class="bg-slate-100 text-slate-900 text-sm font-bold">
            <th class="border border-slate-300 py-3 px-4 text-center w-16">Sl.No</th>
            <th class="border border-slate-300 py-3 px-4 text-left">Contestant Name</th>
            <th class="border border-slate-300 py-3 px-4 text-center w-36">Code Letter</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-300 text-sm">
          ${comp.contestants.map((c, index) => `
            <tr>
              <td class="border border-slate-300 py-3 px-4 text-center">${index + 1}</td>
              <td class="border border-slate-300 py-3 px-4 font-ml font-bold">${c.name}</td>
              <td class="border border-slate-300 py-3 px-4 text-center font-bold text-lg">${c.code || "Not Drawn"}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>

      <div class="pt-12 flex justify-between text-xs text-slate-500">
        <span>Generated: ${new Date().toLocaleString()}</span>
        <span>Signature of General Convenor: ____________________</span>
      </div>
    </div>
  `;

  // Trigger print dialog
  window.print();
  printArea.innerHTML = "";
}

// Print single code slip card for contestant/judges
function printSingleCodeSlip() {
  const comp = competitions.find(c => c.id === activeCompetitionId);
  if (!comp) return;

  const codeText = document.getElementById("reveal-code-text").innerText;
  const contestantName = document.getElementById("reveal-contestant-name").innerText;

  const printArea = document.getElementById("print-area");
  printArea.innerHTML = `
    <div class="flex items-center justify-center min-h-screen">
      <div class="border-2 border-dashed border-slate-900 p-8 w-[90mm] h-[50mm] text-center flex flex-col justify-between rounded-xl print-card">
        <div>
          <span class="text-[9px] uppercase tracking-wider text-slate-500 block">Tirur Division Sahithyolsavam</span>
          <h2 class="text-sm font-bold font-ml text-slate-950">തിരൂർ ഡിവിഷൻ സാഹിത്യോത്സവം</h2>
          <p class="text-[10px] font-ml text-slate-700 truncate mt-0.5">${comp.name}</p>
        </div>
        <div class="my-3">
          <span class="text-4xl font-extrabold text-slate-900 font-sans tracking-tight">${codeText}</span>
        </div>
        <div class="border-t border-slate-300 pt-1 flex items-center justify-between text-[10px]">
          <span class="font-ml truncate font-bold text-slate-900">Name: ${contestantName}</span>
          <span class="text-[8px] text-slate-400 font-mono">${new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
        </div>
      </div>
    </div>
  `;

  window.print();
  printArea.innerHTML = "";
}

// Print all code slips for a competition in grid layout (easy to cut paper)
function printCompetitionSlips() {
  const comp = competitions.find(c => c.id === activeCompetitionId);
  if (!comp) return;

  const printArea = document.getElementById("print-area");
  printArea.innerHTML = `
    <div class="grid grid-cols-2 gap-6 p-4">
      ${comp.contestants.filter(c => c.code !== "").map(c => `
        <div class="border-2 border-dashed border-slate-800 p-5 h-[45mm] text-center flex flex-col justify-between rounded-lg print-card page-break-inside-avoid">
          <div>
            <span class="text-[8px] uppercase tracking-wider text-slate-500 block">Tirur Division Sahithyolsavam</span>
            <h2 class="text-xs font-bold font-ml text-slate-950">തിരൂർ ഡിവിഷൻ സാഹിത്യോത്സവം</h2>
            <p class="text-[9px] font-ml text-slate-700 truncate mt-0.5">${comp.name}</p>
          </div>
          <div class="my-2">
            <span class="text-3xl font-extrabold text-slate-900 font-sans tracking-tight">${c.code}</span>
          </div>
          <div class="border-t border-slate-200 pt-1.5 flex items-center justify-between text-[9px]">
            <span class="font-ml truncate font-bold text-slate-800">Contestant: ${c.name}</span>
            <span class="text-slate-400">Convenor sign</span>
          </div>
        </div>
      `).join("")}
    </div>
  `;

  window.print();
  printArea.innerHTML = "";
}

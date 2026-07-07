//the constants below are the default values for the report. They can be modified in the code, but not through the UI.
const defaultLights = [
  {name:"KITCHEN AFT WHITE LIGHT (LEFT)", on:false, time:"21:25"},
  {name:"KITCHEN AFT WHITE LIGHT (RIGHT)", on:false, time:"21:25"},
];

const defaultAircons = [
  {name:"AIRCON - LIVING ROOM", on:true, time:"15:25"},
  {name:"AIRCON - KITCHEN AFT", on:true, time:"15:25"},
];

const defaultFans = [
  {name:"CEILING FAN CIRCULATION", on:false},
];

const defaultTasks = [
  {text:"Dry leaves swept outside the space", done:true},
  {text:"Stairs Brushed", done:true},
];

const defaultGlass = [
  {text:"Main Door Glass Wiped", done:true},
  {text:"West Glass Wiped", done:true},
];

const defaultWc = [
  {text:"WR Glass Wiped", done:true},
  {text:"Wiped mirror", done:true},
  {text:"Shower curtain sprayed w/ fab con", done:true},
  {text:"Wiped and sanitized door inside and outside with alcohol", done:true}
];

const defaultIntro =
"As we rebuild this habit on mastering our basic roles, please send PHOTO endorsements of task completion:";

const defaultEndorsements = [
  {text:"WC Condition", done:true},
  {text:"Cutlery upkeep", done:true},
  {text:"Water barrels", done:true},
];

let lights = [], aircons = [], fans = [], tasks = [], glass = [], wc = [], endorsements = [];
let occWalkin = [], occMembership = [], occFlexi = [], occGuest1 = [], occGuest2 = [];

function nowTime(){
  const d = new Date();
  return String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0");
}

function init(){
  document.getElementById("updateTime").value = nowTime();
  document.getElementById("introNote").value = defaultIntro;
  document.getElementById("extraNotes").value = "";

  lights = JSON.parse(JSON.stringify(defaultLights));
  aircons = JSON.parse(JSON.stringify(defaultAircons));
  fans = JSON.parse(JSON.stringify(defaultFans));
  tasks = JSON.parse(JSON.stringify(defaultTasks));
  glass = JSON.parse(JSON.stringify(defaultGlass));
  wc = JSON.parse(JSON.stringify(defaultWc));
  endorsements = JSON.parse(JSON.stringify(defaultEndorsements));

  occWalkin = []; occMembership = []; occFlexi = []; occGuest1 = []; occGuest2 = [];

  renderSwitch(lights, "lightList", true, "bulb");
  renderSwitch(aircons, "airconList", true, "fan");
  renderSwitch(fans, "fanList", false, "fan");
  renderCheck(tasks, "taskList");
  renderCheck(glass, "glassList");
  renderCheck(wc, "wcList");
  renderCheck(endorsements, "endorseList");

  renderPerson(occWalkin, "occWalkinList");
  renderPerson(occMembership, "occMembershipList");
  renderPerson(occFlexi, "occFlexiList");
  renderPerson(occGuest1, "occGuest1List");
  renderPerson(occGuest2, "occGuest2List");
}

// ---------- occupancy: name + individual arrival time ----------
// This is a special case of the generic switch, but without the on/off toggle. It is used for recording the names of people in the space, and their individual arrival times.
function renderPerson(arr, containerId){
  const el = document.getElementById(containerId);
  el.innerHTML = "";
  arr.forEach((p, i) => {
    const row = document.createElement("div");
    row.className = "switch-row";
    row.innerHTML = `
      <input type="text" class="label-input" placeholder="Name" value="${escapeAttr(p.name)}">
      <input type="time" class="time-input" value="${p.time || ''}">
      <button class="del-btn">✕</button>
    `;
    row.querySelector('.label-input').oninput = function(){ arr[i].name = this.value; };
    row.querySelector('input[type=time]').onchange = function(){ arr[i].time = this.value; };
    row.querySelector('.del-btn').onclick = function(){ arr.splice(i,1); renderPerson(arr, containerId); };
    el.appendChild(row);
  });
}
function addPerson(arr, containerId){
  arr.push({name:"", time: nowTime()});
  renderPerson(arr, containerId);
}

function escapeAttr(s){
  return String(s).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;");
}

// ---------- generic switch (name + optional time + on/off) ----------
// This is used for lights, aircons, and fans. It allows the user to specify a name, an optional time, and whether the switch is on or off.
function renderSwitch(arr, containerId, hasTime, iconType){
  iconType = iconType || "bulb";
  const emoji = iconType === "fan" ? "🌀" : "💡";
  const litClass = iconType === "fan" ? "spin" : "lit";
  const el = document.getElementById(containerId);
  el.innerHTML = "";
  arr.forEach((s, i) => {
    const row = document.createElement("div");
    row.className = "switch-row";
    row.innerHTML = `
      <span class="row-icon ${s.on ? litClass : ''}">${emoji}</span>
      <label class="toggle">
        <input type="checkbox" ${s.on ? "checked" : ""} data-i="${i}">
        <span class="track"></span>
        <span class="knob"></span>
      </label>
      <input type="text" class="label-input" placeholder="Type the specific name (e.g. Bulb near entrance)" value="${escapeAttr(s.name)}" data-i="${i}" data-field="name">
      ${hasTime ? `<input type="time" class="time-input" value="${s.time || ''}" data-i="${i}" data-field="time">` : ""}
      <button class="del-btn" data-i="${i}">✕</button>
    `;
    row.querySelector('input[type=checkbox]').onchange = function(){ 
      arr[i].on = this.checked;
      row.querySelector('.row-icon').classList.toggle(litClass, this.checked);
    };
    row.querySelector('.label-input').oninput = function(){ arr[i].name = this.value; };
    if (hasTime) row.querySelector('input[type=time]').onchange = function(){ arr[i].time = this.value; };
    row.querySelector('.del-btn').onclick = function(){ arr.splice(i,1); renderSwitch(arr, containerId, hasTime, iconType); };
    el.appendChild(row);
  });
}
function addItem(arr, containerId, noTime, iconType){
  arr.push({name:"", on:false, time: noTime ? undefined : nowTime()});
  renderSwitch(arr, containerId, !noTime, iconType);
}

// ---------- generic checklist (text + done) ----------
// This is used for tasks, glass, wc, and endorsements. It allows the user to specify a text description and whether the item is done or not.
function renderCheck(arr, containerId){
  const el = document.getElementById(containerId);
  el.innerHTML = "";
  arr.forEach((t, i) => {
    const row = document.createElement("div");
    row.className = "check-row" + (t.done ? " done" : "");
    row.innerHTML = `
      <input type="checkbox" ${t.done ? "checked" : ""}>
      <input type="text" value="${escapeAttr(t.text)}">
      <button class="del-btn">✕</button>
    `;
    row.querySelector('input[type=checkbox]').onchange = function(){ 
      arr[i].done = this.checked; renderCheck(arr, containerId); };
    row.querySelector('input[type=text]').oninput = function(){ arr[i].text = this.value; };
    row.querySelector('.del-btn').onclick = function(){ arr.splice(i,1); renderCheck(arr, containerId); };
    el.appendChild(row);
  });

}
function addCheck(arr, containerId){
  arr.push({text:"New item", done:false});
  renderCheck(arr, containerId);
}

// ---------- build report text ----------
function buildReport(){
  const time = document.getElementById("updateTime").value || nowTime();
  const intro = document.getElementById("introNote").value.trim();
  const extra = document.getElementById("extraNotes").value.trim();
  const includeTag = document.getElementById("includeTag").checked;

  const named = arr => arr.filter(p => p.name && p.name.trim());
  const walkin = named(occWalkin);
  const membership = named(occMembership);
  const flexi = named(occFlexi);
  const guest1 = named(occGuest1);
  const guest2 = named(occGuest2);

  const totalCount = walkin.length + membership.length + flexi.length + guest1.length + guest2.length;

  //This will build the report text based on the current state of the data. It will include the time, total count, and details of each group, as well as the status of lights, aircons, fans, tasks, glass, wc, endorsements, and any extra notes or tag line.
  let lines = [];
  lines.push(`🚀 Space Update ${time}`);
  lines.push(`${totalCount} Member/ Client In`);
  const addGroup = (label, arr) => {
    if (!arr.length) return;
    lines.push(`${label}:`);
    arr.forEach(p => lines.push(`  • ${p.name}${p.time ? ` (${p.time})` : ""}`));
  };
  addGroup("Walk-in Clients", walkin);
  addGroup("Membership", membership);
  addGroup("Flexipass", flexi);
  addGroup("Guest Room 1", guest1);
  addGroup("Guest Room 2", guest2);

  lines.push("");
  lights.filter(s=>s.name.trim()).forEach(s => lines.push(`${s.name}: ${s.on ? "ON" : "OFF"}| ${s.time}`));

  lines.push("");
  aircons.filter(s=>s.name.trim()).forEach(s => lines.push(`${s.name}: ${s.on ? "ON" : "OFF"}| ${s.time}`));
  fans.filter(s=>s.name.trim()).forEach(s => lines.push(`${s.name}: ${s.on ? "ON" : "OFF"}`));

  lines.push("");
  tasks.filter(t=>t.done).forEach(t => lines.push(t.text));

  lines.push("");
  glass.filter(t=>t.done).forEach(t => lines.push(t.text));

  lines.push("");
  lines.push("WC CLEANING");
  lines.push("");
  wc.filter(t=>t.done).forEach(t => lines.push(t.text));

  lines.push("");
  if (intro) lines.push(intro);
  const endorseDone = endorsements.filter(t=>t.done);
  if (endorseDone.length){ lines.push(""); endorseDone.forEach(t => lines.push(t.text)); }
  if (extra){ lines.push(""); lines.push(extra); }
  if (includeTag){ lines.push(""); lines.push(document.getElementById("tagLineText").value); }

  return lines.join("\n");
}

function preview(){
  document.getElementById("previewText").textContent = buildReport();
  document.getElementById("overlay").classList.add("show");
}
function closePreview(){
  document.getElementById("overlay").classList.remove("show");
}

async function copyReport(){
  const text = buildReport();
  try{
    await navigator.clipboard.writeText(text);
    showToast();
  }catch(e){
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
    showToast();
  }
}
function showToast(){
  const t = document.getElementById("toast");
  t.classList.add("show");
  setTimeout(()=>t.classList.remove("show"), 1600);
}

init();
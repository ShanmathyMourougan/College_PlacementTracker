const STORAGE_KEY = "placement-tracker-demo-v1";

const pageMeta = {
  studentDashboard: ["Student portal", "Student Dashboard"],
  tracker: ["Student portal", "Application Tracker"],
  resume: ["Student portal", "Resume Builder"],
  interview: ["Student portal", "Interview Prep"],
  officerDashboard: ["Placement officer", "Officer Dashboard"],
  students: ["Placement officer", "Student Management"],
  drives: ["Placement officer", "Drive Management"],
  hodAnalytics: ["Faculty / HOD", "HOD Analytics"],
  approvals: ["Faculty / HOD", "Offer Approvals"],
  notifications: ["Shared", "Notifications Hub"],
  profile: ["Shared", "Profile & Settings"],
  auth: ["Shared", "Auth Pages"],
  roadmap: ["Build roadmap", "Six Week Build Plan"]
};

const navGroups = [
  ["Student", [
    ["studentDashboard", "Dashboard"],
    ["tracker", "Application tracker"],
    ["resume", "Resume builder"],
    ["interview", "Interview prep"]
  ]],
  ["Officer", [
    ["officerDashboard", "Officer dashboard"],
    ["students", "Student management"],
    ["drives", "Drive management"]
  ]],
  ["HOD", [
    ["hodAnalytics", "HOD analytics"],
    ["approvals", "Approvals"]
  ]],
  ["Shared", [
    ["notifications", "Notifications hub"],
    ["profile", "Profile settings"],
    ["auth", "Auth pages"],
    ["roadmap", "Roadmap + tech"]
  ]]
];

const initialState = {
  page: "studentDashboard",
  role: "student",
  applications: [
    { id: "a1", company: "Zoho", role: "Frontend Intern", date: "2026-06-02", stage: "Applied" },
    { id: "a2", company: "TCS", role: "Software Trainee", date: "2026-06-05", stage: "Shortlisted" },
    { id: "a3", company: "Infosys", role: "Systems Engineer", date: "2026-06-08", stage: "Interview Scheduled" },
    { id: "a4", company: "Wipro", role: "Project Engineer", date: "2026-06-10", stage: "Offer Received" }
  ],
  students: [
    { name: "Shanmathy M", dept: "IT", cgpa: 8.7, skills: "React, Java, SQL", status: "Shortlisted" },
    { name: "Priya Raman", dept: "CSE", cgpa: 9.1, skills: "Python, ML, Django", status: "Placed" },
    { name: "Arun Kumar", dept: "ECE", cgpa: 8.1, skills: "Java, Spring, MySQL", status: "Applied" },
    { name: "Nisha Patel", dept: "IT", cgpa: 8.4, skills: "UI, React, Node", status: "Offer Review" },
    { name: "Farhan Ali", dept: "EEE", cgpa: 7.9, skills: "C, Aptitude, Linux", status: "Not Placed" }
  ],
  drives: [
    { company: "Zoho", role: "Developer", rounds: "Aptitude, Technical, HR", criteria: "CGPA 8.0+, IT/CSE", slots: 48 },
    { company: "Accenture", role: "ASE", rounds: "Coding, Communication, HR", criteria: "All branches, no arrears", slots: 120 }
  ],
  approvals: [
    { student: "Priya Raman", company: "TCS", package: "6.5 LPA", status: "Pending" },
    { student: "Nisha Patel", company: "Wipro", package: "5.8 LPA", status: "Pending" }
  ],
  practiced: {},
  notes: {},
  resumeScore: null,
  messages: [
    { from: "Officer", text: "Shortlist for Zoho is published. Check your tracker." },
    { from: "You", text: "Thank you, I uploaded my latest resume." }
  ]
};

let state = loadState();
let toastTimer;

const nav = document.querySelector("#nav");
const page = document.querySelector("#page");
const pageTitle = document.querySelector("#pageTitle");
const pageRole = document.querySelector("#pageRole");
const toast = document.querySelector("#toast");

document.querySelectorAll(".role-pill").forEach((button) => {
  button.addEventListener("click", () => {
    state.role = button.dataset.role;
    state.page = state.role === "student" ? "studentDashboard" : state.role === "officer" ? "officerDashboard" : "hodAnalytics";
    saveState();
    render();
  });
});

document.querySelector("#demoDataButton").addEventListener("click", () => {
  state = structuredClone(initialState);
  saveState();
  render();
  showToast("Demo data reset.");
});

document.body.addEventListener("click", (event) => {
  const pageButton = event.target.closest("[data-page]");
  if (pageButton) {
    state.page = pageButton.dataset.page;
    saveState();
    render();
  }

  const action = event.target.closest("[data-action]");
  if (!action) return;
  const id = action.dataset.id;

  if (action.dataset.action === "move") moveApplication(id, action.dataset.to);
  if (action.dataset.action === "practice") togglePractice(id);
  if (action.dataset.action === "approve") updateApproval(id, "Approved");
  if (action.dataset.action === "flag") updateApproval(id, "Flagged");
  if (action.dataset.action === "export") exportStudents();
});

document.body.addEventListener("submit", (event) => {
  event.preventDefault();
  if (event.target.id === "applicationForm") addApplication(event.target);
  if (event.target.id === "driveForm") addDrive(event.target);
  if (event.target.id === "chatForm") sendMessage(event.target);
  if (event.target.id === "resumeForm") analyzeResume(event.target);
  if (event.target.id === "profileForm") showToast("Profile preferences saved for demo.");
  if (event.target.id === "authForm") showToast("OTP sent to college email for demo login.");
});

document.body.addEventListener("input", (event) => {
  if (event.target.id === "studentSearch" || event.target.id === "deptFilter" || event.target.id === "statusFilter") {
    renderStudentRows();
  }
  if (event.target.matches("[data-note]")) {
    state.notes[event.target.dataset.note] = event.target.value;
    saveState();
  }
});

document.body.addEventListener("change", (event) => {
  if (!event.target.matches("[data-move-select]")) return;
  const button = event.target.parentElement.querySelector("[data-action='move']");
  button.dataset.to = event.target.value;
});

render();

function loadState() {
  try {
    return { ...structuredClone(initialState), ...JSON.parse(localStorage.getItem(STORAGE_KEY)) };
  } catch {
    return structuredClone(initialState);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function render() {
  renderNav();
  document.querySelectorAll(".role-pill").forEach((button) => {
    button.classList.toggle("active", button.dataset.role === state.role);
  });
  const [role, title] = pageMeta[state.page];
  pageRole.textContent = role;
  pageTitle.textContent = title;

  const renderers = {
    studentDashboard,
    tracker,
    resume,
    interview,
    officerDashboard,
    students,
    drives,
    hodAnalytics,
    approvals,
    notifications,
    profile,
    auth,
    roadmap
  };
  page.innerHTML = renderers[state.page]();
  if (state.page === "students") renderStudentRows();
}

function renderNav() {
  nav.innerHTML = navGroups.map(([group, links]) => `
    <div class="nav-group">${group}</div>
    ${links.map(([id, label]) => `
      <button class="nav-button ${state.page === id ? "active" : ""}" data-page="${id}">
        <span>${label}</span><span>${countBadge(id)}</span>
      </button>
    `).join("")}
  `).join("");
}

function countBadge(id) {
  if (id === "tracker") return state.applications.length;
  if (id === "students") return state.students.length;
  if (id === "approvals") return state.approvals.filter((item) => item.status === "Pending").length;
  return "";
}

function studentDashboard() {
  const placed = state.applications.some((app) => app.stage === "Offer Received");
  return `
    <section class="hero-panel">
      <div>
        <p class="eyebrow">Placement status</p>
        <h3>${placed ? "Offer received. Keep interview prep warm." : "Applications moving through the pipeline."}</h3>
        <p class="muted">Track company drives, shortlist updates, interview notes, and resume readiness from one student workspace.</p>
        <div class="chip-row">
          <span class="tag green">4 active applications</span>
          <span class="tag amber">2 upcoming drives</span>
          <span class="tag">Resume AI ready</span>
        </div>
      </div>
      <div class="progress-ring" style="--value:72"><div><span>Pipeline</span><strong>72%</strong></div></div>
    </section>
    <section class="grid-3">
      ${metric("Upcoming drives", "5", "Zoho, TCS this week")}
      ${metric("Shortlists", "2", "+1 since yesterday")}
      ${metric("Notifications", "8", "3 unread alerts")}
    </section>
    <section class="grid-2">
      <div class="panel"><h3>Upcoming drives</h3>${list(["Zoho - Developer Intern - Jun 2", "Accenture - ASE - Jun 7", "Infosys - Systems Engineer - Jun 12"])}</div>
      <div class="panel"><h3>Recent notifications</h3>${list(["Resume score improved to 82", "TCS shortlisted you for round 1", "HOD approved Priya Raman offer"])}</div>
    </section>
  `;
}

function tracker() {
  const stages = ["Applied", "Shortlisted", "Interview Scheduled", "Offer Received", "Rejected"];
  return `
    <section class="panel">
      <h3>Add application</h3>
      <form id="applicationForm" class="form-grid">
        <label>Company<input name="company" required placeholder="Example: Zoho"></label>
        <label>Role<input name="role" required placeholder="Example: Frontend Intern"></label>
        <label>Date<input name="date" type="date" required></label>
        <label>Stage<select name="stage">${stages.map((stage) => `<option>${stage}</option>`).join("")}</select></label>
        <button class="primary-button" type="submit">Add to tracker</button>
      </form>
    </section>
    <section class="kanban">
      ${stages.map((stage) => `
        <div class="kanban-column">
          <h3>${stage}<span>${state.applications.filter((app) => app.stage === stage).length}</span></h3>
          ${state.applications.filter((app) => app.stage === stage).map((app) => appCard(app, stages)).join("") || `<p class="muted">No cards yet.</p>`}
        </div>
      `).join("")}
    </section>
  `;
}

function appCard(app, stages) {
  return `
    <article class="application-card">
      <strong>${escapeHtml(app.company)}</strong>
      <span>${escapeHtml(app.role)}</span>
      <span class="meta">${escapeHtml(app.date)}</span>
      <div class="actions">
        <select aria-label="Move ${escapeHtml(app.company)}" data-move-select="${app.id}">
          ${stages.map((stage) => `<option ${stage === app.stage ? "selected" : ""}>${stage}</option>`).join("")}
        </select>
        <button class="mini-button" data-action="move" data-id="${app.id}" data-to="${app.stage}">Move</button>
      </div>
    </article>
  `;
}

function resume() {
  return `
    <section class="grid-2">
      <div class="panel">
        <h3>Resume sections</h3>
        <form id="resumeForm" class="form-grid">
          <label>Education<textarea name="education" required>B.Tech IT, CGPA 8.7</textarea></label>
          <label>Skills<textarea name="skills" required>React, Java, SQL, Node.js</textarea></label>
          <label>Projects<textarea name="projects" required>Placement tracker, queue management app</textarea></label>
          <label>Experience<textarea name="experience">Frontend internship, team projects</textarea></label>
          <button class="primary-button" type="submit">Analyze with AI</button>
        </form>
      </div>
      <div class="panel">
        <h3>Claude AI analysis mock</h3>
        <div class="resume-score"><div><span>Resume score</span><strong>${state.resumeScore || 78}</strong><span>/ 100</span></div></div>
        <div class="timeline">${list([
          "Add measurable project outcomes, like users served or response time improved.",
          "Move strongest technical skills into the top summary.",
          "Add one deployment link for every major project."
        ])}</div>
      </div>
    </section>
  `;
}

function interview() {
  const questions = [
    "Explain your placement tracker architecture.",
    "How does role-based authentication work in NextAuth?",
    "Write SQL to find students eligible for a drive.",
    "How would you debug Socket.io message delays?",
    "Tell me about a project challenge and how you solved it."
  ];
  return `
    <section class="grid-2">
      <div class="panel">
        <h3>Mock Q&A by role</h3>
        <div class="question-list">
          ${questions.map((question, index) => `
            <div class="list-item">
              <strong>${question}</strong>
              <span class="tag ${state.practiced[index] ? "green" : ""}">${state.practiced[index] ? "Practiced" : "To practice"}</span>
              <button class="mini-button" data-action="practice" data-id="${index}">Toggle practice</button>
            </div>
          `).join("")}
        </div>
      </div>
      <div class="panel">
        <h3>Company notes</h3>
        ${state.applications.map((app) => `
          <label>${escapeHtml(app.company)} notes
            <textarea data-note="${app.id}" placeholder="Interview prep notes">${escapeHtml(state.notes[app.id] || "")}</textarea>
          </label>
        `).join("")}
      </div>
    </section>
  `;
}

function officerDashboard() {
  return `
    <section class="grid-3">
      ${metric("Students placed today", "14", "+6 vs yesterday")}
      ${metric("Active drives", "7", "3 closing soon")}
      ${metric("Pending shortlists", "42", "Needs review")}
    </section>
    <section class="grid-2">
      <div class="panel"><h3>Recent student activity</h3>${list(["Shanmathy moved Zoho to Shortlisted", "Priya uploaded offer letter", "Arun booked Accenture technical slot", "Nisha updated resume"])}</div>
      <div class="panel"><h3>Quick actions</h3><div class="chip-row">
        <button class="primary-button" data-page="drives">Create drive</button>
        <button class="ghost-button" data-page="students">Review students</button>
        <button class="ghost-button" data-page="notifications">Send notice</button>
      </div></div>
    </section>
  `;
}

function students() {
  return `
    <section class="panel">
      <h3>Filterable student table</h3>
      <div class="filters">
        <input id="studentSearch" placeholder="Search name or skills">
        <select id="deptFilter"><option value="">All departments</option><option>IT</option><option>CSE</option><option>ECE</option><option>EEE</option></select>
        <select id="statusFilter"><option value="">All offer statuses</option><option>Placed</option><option>Shortlisted</option><option>Applied</option><option>Offer Review</option><option>Not Placed</option></select>
        <button class="ghost-button" data-action="export">Export CSV</button>
        <button class="primary-button">Bulk email selected</button>
      </div>
      <div class="table-wrap"><table><thead><tr><th>Name</th><th>Dept</th><th>CGPA</th><th>Skills</th><th>Status</th></tr></thead><tbody id="studentRows"></tbody></table></div>
    </section>
  `;
}

function renderStudentRows() {
  const search = document.querySelector("#studentSearch")?.value.toLowerCase() || "";
  const dept = document.querySelector("#deptFilter")?.value || "";
  const status = document.querySelector("#statusFilter")?.value || "";
  const rows = state.students.filter((student) => {
    const matchesSearch = `${student.name} ${student.skills}`.toLowerCase().includes(search);
    return matchesSearch && (!dept || student.dept === dept) && (!status || student.status === status);
  });
  document.querySelector("#studentRows").innerHTML = rows.map((student) => `
    <tr><td>${escapeHtml(student.name)}</td><td>${student.dept}</td><td>${student.cgpa}</td><td>${escapeHtml(student.skills)}</td><td><span class="tag">${student.status}</span></td></tr>
  `).join("");
}

function drives() {
  return `
    <section class="grid-2">
      <div class="panel">
        <h3>Create company visit</h3>
        <form id="driveForm" class="form-grid">
          <label>Company<input name="company" required placeholder="Company name"></label>
          <label>Role<input name="role" required placeholder="Role"></label>
          <label>Rounds<input name="rounds" required placeholder="Aptitude, Technical, HR"></label>
          <label>Eligibility<input name="criteria" required placeholder="CGPA 8+, IT/CSE"></label>
          <label>Slots<input name="slots" type="number" value="60" min="1"></label>
          <button class="primary-button" type="submit">Publish drive</button>
        </form>
      </div>
      <div class="panel"><h3>Active drives</h3>${state.drives.map((drive) => `
        <div class="list-item"><strong>${escapeHtml(drive.company)} - ${escapeHtml(drive.role)}</strong><span>${escapeHtml(drive.rounds)}</span><br><span class="meta">${escapeHtml(drive.criteria)} - ${drive.slots} slots</span></div>
      `).join("")}</div>
    </section>
  `;
}

function hodAnalytics() {
  return `
    <section class="grid-3">
      ${metric("Dept placement", "84%", "+9% YoY")}
      ${metric("Average package", "6.8 LPA", "+1.2 LPA")}
      ${metric("Top recruiters", "18", "This season")}
    </section>
    <section class="grid-2">
      <div class="panel"><h3>Placement percentage by branch</h3>${bars([["IT", 88], ["CSE", 91], ["ECE", 74], ["EEE", 69], ["MECH", 61]])}</div>
      <div class="panel"><h3>Average package trend</h3><div class="line-chart">${[4.8, 5.4, 5.9, 6.2, 6.8].map((value, i) => `<div class="chart-stick"><span style="height:${value * 22}px"></span>20${22 + i}</div>`).join("")}</div></div>
    </section>
    <section class="panel"><h3>Top recruiting companies</h3><div class="chip-row">${["TCS", "Zoho", "Infosys", "Wipro", "Accenture", "Cognizant"].map((c) => `<span class="tag green">${c}</span>`).join("")}</div></section>
  `;
}

function approvals() {
  return `
    <section class="panel">
      <h3>Offer letter verification queue</h3>
      <div class="timeline">
        ${state.approvals.map((item, index) => `
          <div class="list-item">
            <strong>${escapeHtml(item.student)} - ${escapeHtml(item.company)}</strong>
            <span>${escapeHtml(item.package)} package - <b>${item.status}</b></span>
            <div class="actions">
              <button class="mini-button" data-action="approve" data-id="${index}">Approve</button>
              <button class="mini-button" data-action="flag" data-id="${index}">Flag issue</button>
            </div>
          </div>
        `).join("")}
      </div>
    </section>
  `;
}

function notifications() {
  return `
    <section class="chat-layout">
      <div class="panel">
        <h3>Notification feed</h3>
        <div class="notification-feed">${list(["System alert: Supabase backup complete", "Email sent: Zoho shortlist notice", "OTP delivered for new student registration", "Drive reminder scheduled for 9 AM"])}</div>
      </div>
      <div class="panel chat-window">
        <div>
          <h3>Officer-student chat</h3>
          <div class="messages">${state.messages.map((msg) => `<div class="message ${msg.from === "You" ? "me" : ""}"><strong>${msg.from}</strong><br>${escapeHtml(msg.text)}</div>`).join("")}</div>
        </div>
        <form id="chatForm" class="row">
          <input name="message" required placeholder="Type a Socket.io style message">
          <button class="primary-button" type="submit">Send</button>
        </form>
      </div>
    </section>
  `;
}

function profile() {
  return `
    <section class="panel">
      <h3>Profile and settings</h3>
      <form id="profileForm" class="form-grid">
        <label>Name<input value="Shanmathy M"></label>
        <label>College email<input value="shanmathy@college.edu"></label>
        <label>Password<input type="password" value="password"></label>
        <label>Notification preference<select><option>Email + browser</option><option>Email only</option><option>SMS + email</option></select></label>
        <button class="primary-button" type="submit">Save settings</button>
      </form>
    </section>
  `;
}

function auth() {
  return `
    <section class="grid-2">
      <div class="panel">
        <h3>Login / registration</h3>
        <form id="authForm" class="form-grid">
          <label>College email<input type="email" required placeholder="name@college.edu"></label>
          <label>Role<select><option>Student</option><option>Placement officer</option><option>HOD</option></select></label>
          <label>OTP<input placeholder="6 digit OTP"></label>
          <button class="primary-button" type="submit">Continue</button>
        </form>
      </div>
      <div class="panel"><h3>Role assignment</h3>${list(["Student accounts require college email OTP.", "Officers are approved by admin before dashboard access.", "HOD role unlocks department analytics and offer approvals."])}</div>
    </section>
  `;
}

function roadmap() {
  const weeks = [
    "Next.js setup, Prisma schema, NextAuth roles, auth pages",
    "Student dashboard and application tracker CRUD",
    "Resume builder, Claude API integration, file uploads",
    "Officer dashboard, student management, drive management",
    "Socket.io chat, notification system, automated emails",
    "HOD pages, interview prep, polish, Vercel + Supabase"
  ];
  const tech = [
    ["Next.js 14", "App router + RSC"],
    ["Prisma + PG", "ORM + database"],
    ["NextAuth.js", "Role-based auth"],
    ["Socket.io", "Real-time messaging"],
    ["Claude API", "AI resume analyzer"],
    ["Nodemailer", "Automated emails"],
    ["Recharts", "Charts + analytics"],
    ["UploadThing", "Resume uploads"]
  ];
  return `
    <section class="panel"><h3>Six week roadmap</h3><div class="roadmap">${weeks.map((week, index) => `<div class="week-card"><span class="tag">Week ${index + 1}</span><p>${week}</p></div>`).join("")}</div></section>
    <section class="panel"><h3>Tech stack</h3><div class="tech-grid">${tech.map(([name, desc]) => `<button class="tech-card" data-page="roadmap"><strong>${name}</strong><br><span class="muted">${desc}</span></button>`).join("")}</div></section>
  `;
}

function addApplication(form) {
  const data = new FormData(form);
  state.applications.push({
    id: crypto.randomUUID(),
    company: data.get("company"),
    role: data.get("role"),
    date: data.get("date"),
    stage: data.get("stage")
  });
  saveState();
  render();
  showToast("Application added.");
}

function moveApplication(id, stage) {
  const app = state.applications.find((item) => item.id === id);
  if (!app) return;
  app.stage = stage;
  saveState();
  render();
  showToast(`${app.company} moved to ${stage}.`);
}

function analyzeResume(form) {
  const text = Array.from(new FormData(form).values()).join(" ");
  state.resumeScore = Math.min(96, 62 + Math.floor(text.length / 28));
  saveState();
  render();
  showToast("AI resume analysis completed.");
}

function togglePractice(id) {
  state.practiced[id] = !state.practiced[id];
  saveState();
  render();
}

function addDrive(form) {
  const data = new FormData(form);
  state.drives.unshift({
    company: data.get("company"),
    role: data.get("role"),
    rounds: data.get("rounds"),
    criteria: data.get("criteria"),
    slots: data.get("slots")
  });
  saveState();
  render();
  showToast("Drive published.");
}

function updateApproval(index, status) {
  state.approvals[index].status = status;
  saveState();
  render();
  showToast(`Offer ${status.toLowerCase()}.`);
}

function sendMessage(form) {
  const message = new FormData(form).get("message");
  state.messages.push({ from: "You", text: message });
  saveState();
  render();
}

function exportStudents() {
  const csv = ["Name,Dept,CGPA,Skills,Status", ...state.students.map((s) => `${s.name},${s.dept},${s.cgpa},"${s.skills}",${s.status}`)].join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "students.csv";
  link.click();
  URL.revokeObjectURL(url);
  showToast("CSV exported.");
}

function metric(label, value, note) {
  return `<article class="metric-card"><span>${label}</span><strong>${value}</strong><small>${note}</small></article>`;
}

function list(items) {
  return items.map((item) => `<div class="list-item">${item}</div>`).join("");
}

function bars(items) {
  return `<div class="bar-list">${items.map(([label, value]) => `
    <div class="bar-row"><strong>${label}</strong><div class="bar-track"><div class="bar-fill" style="width:${value}%"></div></div><span>${value}%</span></div>
  `).join("")}</div>`;
}

function showToast(message) {
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.hidden = false;
  toastTimer = setTimeout(() => {
    toast.hidden = true;
  }, 3200);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}


"use strict";

// ========================================
// BKMV DIGITAL PORTAL - DEMO VERSION
// ========================================

// 3 AKAUN ADMIN DEMO
const ADMINS = [
  { id: "ADM001", name: "Admin Utama", password: "Admin001!" },
  { id: "ADM002", name: "Admin Kedua", password: "Admin002!" },
  { id: "ADM003", name: "Admin Ketiga", password: "Admin003!" }
];

let currentUser = null;

const $ = id => document.getElementById(id);

const KEYS = {
  staff: "bkmv_staff_v2",
  reports: "bkmv_reports_v2",
  announcements: "bkmv_announcements_v2"
};

// ========================================
// SIMPANAN DATA DEMO
// ========================================

function readData(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error("Ralat membaca data:", error);
    return [];
  }
}

function saveData(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

function getStaff() {
  return readData(KEYS.staff);
}

function getReports() {
  return readData(KEYS.reports);
}

function getAnnouncements() {
  return readData(KEYS.announcements);
}

// ========================================
// PAPARAN HALAMAN
// ========================================

function showPage(pageId) {
  ["homePage", "loginPage", "dashboardPage"].forEach(id => {
    $(id).classList.toggle("hidden", id !== pageId);
  });
}

function showHome() {
  showPage("homePage");
}

function showLogin() {
  $("loginError").textContent = "";
  showPage("loginPage");
}

function logout() {
  currentUser = null;
  $("loginForm").reset();
  $("reportForm").reset();
  showHome();
}

// ========================================
// BANTUAN PAPARAN
// ========================================

function createElement(tag, className, text) {
  const element = document.createElement(tag);

  if (className) {
    element.className = className;
  }

  if (text !== undefined) {
    element.textContent = text;
  }

  return element;
}

function addText(parent, tag, text, className) {
  const element = createElement(tag, className, text);
  parent.appendChild(element);
  return element;
}

function formatDate(value) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return date.toLocaleString("ms-MY");
}

function makeReference(prefix) {
  return prefix + "-" + Date.now() + "-" +
    Math.floor(Math.random() * 1000);
}

// ========================================
// LOG MASUK
// ========================================

$("loginForm").addEventListener("submit", function(event) {
  event.preventDefault();

  const id = $("userID").value.trim().toUpperCase();
  const password = $("password").value;

  $("loginError").textContent = "";

  // SEMAK ADMIN
  const admin = ADMINS.find(account =>
    account.id === id && account.password === password
  );

  if (admin) {
    currentUser = {
      id: admin.id,
      name: admin.name,
      role: "admin"
    };

    openPortal();
    return;
  }

  // SEMAK STAFF
  const staff = getStaff().find(account =>
    account.id === id && account.password === password
  );

  if (staff) {
    currentUser = {
      ...staff,
      role: "staff"
    };

    openPortal();
    return;
  }

  $("loginError").textContent =
    "ID pengguna atau kata laluan tidak betul.";
});

// ========================================
// BUKA PORTAL
// ========================================

function openPortal() {
  showPage("dashboardPage");

  $("welcomeName").textContent =
    "Selamat Datang, " + currentUser.name;

  $("accountType").textContent =
    currentUser.role === "admin"
      ? "Pentadbir BKMV • " + currentUser.id
      : "Staff BKMV • " + currentUser.id;

  buildNavigation();
  updateProfile();
  updateDashboard();
  renderReports();
  renderAnnouncements();
  renderStaffList();

  showSection("dashboardSection");
}

// ========================================
// MENU ADMIN DAN STAFF
// ========================================

const ADMIN_MENU = [
  ["dashboardSection", "Dashboard"],
  ["adminReportsSection", "Laporan Masuk"],
  ["announcementSection", "Pusat Maklumat"],
  ["staffManagementSection", "Pengurusan Staff"],
  ["profileSection", "Profil Admin"]
];

const STAFF_MENU = [
  ["dashboardSection", "Dashboard"],
  ["reportSection", "Hantar Laporan"],
  ["announcementSection", "Pengumuman"],
  ["profileSection", "Kad ID Saya"]
];

function buildNavigation() {
  const nav = $("portalNav");
  nav.replaceChildren();

  const menus = currentUser.role === "admin"
    ? ADMIN_MENU
    : STAFF_MENU;

  menus.forEach(([sectionId, label]) => {
    const button = createElement("button", "", label);
    button.type = "button";
    button.dataset.section = sectionId;

    button.addEventListener("click", function() {
      showSection(sectionId);
    });

    nav.appendChild(button);
  });

  $("announcementAdminArea").classList.toggle(
    "hidden",
    currentUser.role !== "admin"
  );
}

function showSection(sectionId) {
  const allowedSections = currentUser.role === "admin"
    ? ADMIN_MENU.map(item => item[0])
    : STAFF_MENU.map(item => item[0]);

  if (!allowedSections.includes(sectionId)) {
    return;
  }

  document.querySelectorAll(".portal-section").forEach(section => {
    section.classList.add("hidden");
  });

  $(sectionId).classList.remove("hidden");

  document.querySelectorAll(".portal-nav button").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.section === sectionId
    );
  });

  if (sectionId === "adminReportsSection" ||
      sectionId === "reportSection") {
    renderReports();
  }

  if (sectionId === "announcementSection") {
    renderAnnouncements();
  }

  if (sectionId === "staffManagementSection") {
    renderStaffList();
  }
}

// ========================================
// DASHBOARD
// ========================================

function updateDashboard() {
  const reports = getReports();
  const staff = getStaff();
  const announcements = getAnnouncements();

  const stats = $("dashboardStats");
  stats.replaceChildren();

  let values;

  if (currentUser.role === "admin") {
    values = [
      ["Jumlah Staff", staff.length],
      ["Jumlah Laporan", reports.length],
      ["Pengumuman", announcements.length]
    ];
  } else {
    const myReports = reports.filter(
      report => report.staffId === currentUser.id
    );

    values = [
      ["Laporan Saya", myReports.length],
      ["Pengumuman", announcements.length],
      ["ID Staff", currentUser.id]
    ];
  }

  values.forEach(([label, value]) => {
    const card = createElement("div", "stat-card");

    addText(card, "span", label);
    addText(card, "strong", String(value));

    stats.appendChild(card);
  });

  $("dashboardWelcome").textContent =
    currentUser.role === "admin"
      ? "Anda boleh mengurus laporan, maklumat rasmi dan akaun staff melalui menu di atas."
      : "Anda boleh membaca pengumuman, menghantar laporan dan menyemak maklum balas Admin.";
}

// ========================================
// PROFIL
// ========================================

function updateProfile() {
  $("profileName").textContent = currentUser.name;
  $("profileID").textContent = currentUser.id;

  $("profilePosition").textContent =
    currentUser.role === "admin"
      ? "Pentadbir"
      : currentUser.position;

  $("profileDepartment").textContent =
    currentUser.role === "admin"
      ? "Pentadbiran BKMV"
      : currentUser.department;

  $("profileEmail").textContent =
    currentUser.role === "admin"
      ? "Akaun pentadbir: " + currentUser.id
      : "E-mel: " + currentUser.email;
}

// ========================================
// STAFF HANTAR LAPORAN
// ========================================

$("reportForm").addEventListener("submit", function(event) {
  event.preventDefault();

  if (!currentUser || currentUser.role !== "staff") {
    return;
  }

  const title = $("reportTitle").value.trim();
  const category = $("reportCategory").value;
  const description = $("reportDescription").value.trim();

  if (!title || !category || !description) {
    alert("Sila lengkapkan semua ruangan laporan.");
    return;
  }

  const reports = getReports();

  const newReport = {
    id: makeReference("LAP"),
    staffId: currentUser.id,
    staffName: currentUser.name,
    title,
    category,
    description,
    status: "Baharu",
    response: "",
    createdAt: new Date().toISOString()
  };

  reports.unshift(newReport);
  saveData(KEYS.reports, reports);

  this.reset();

  $("reportNotice").textContent =
    "Laporan berjaya dihantar. Nombor rujukan: " + newReport.id;

  $("reportNotice").classList.remove("hidden");

  renderReports();
  updateDashboard();
});

// ========================================
// PAPAR LAPORAN
// ========================================

function renderReports() {
  if (!currentUser) return;

  const isAdmin = currentUser.role === "admin";
  const target = isAdmin ? $("allReports") : $("myReports");

  target.replaceChildren();

  let reports = getReports();

  if (!isAdmin) {
    reports = reports.filter(report =>
      report.staffId === currentUser.id
    );
  }

  if (reports.length === 0) {
    target.appendChild(
      createElement("p", "empty-state", "Tiada laporan dijumpai.")
    );
    return;
  }

  reports.forEach(report => {
    const card = createElement("article", "record-card");

    addText(card, "h3", report.title);
    addText(card, "p", "No. Rujukan: " + report.id, "record-meta");
    addText(card, "p", "Penghantar: " + report.staffName + " (" + report.staffId + ")");
    addText(card, "p", "Kategori: " + report.category);
    addText(card, "p", "Keterangan: " + report.description);
    addText(card, "p", "Tarikh: " + formatDate(report.createdAt), "record-meta");

    const status = createElement(
      "span",
      "status",
      "Status: " + report.status
    );

    if (report.status === "Selesai") {
      status.classList.add("done");
    } else if (report.status === "Dalam Semakan") {
      status.classList.add("review");
    }

    card.appendChild(status);

    if (report.response) {
      addText(card, "p", "Maklum balas Admin: " + report.response);
    }

    if (isAdmin) {
      addText(card, "label", "Kemaskini status");

      const statusSelect = document.createElement("select");

      ["Baharu", "Dalam Semakan", "Selesai"].forEach(value => {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = value;
        option.selected = report.status === value;
        statusSelect.appendChild(option);
      });

      card.appendChild(statusSelect);

      addText(card, "label", "Balasan kepada Staff");

      const reply = document.createElement("textarea");
      reply.rows = 3;
      reply.maxLength = 2000;
      reply.value = report.response || "";
      reply.placeholder = "Tulis maklum balas...";
      card.appendChild(reply);

      const saveButton = createElement(
        "button",
        "small-btn",
        "Simpan Maklum Balas"
      );

      saveButton.type = "button";

      saveButton.addEventListener("click", function() {
        const latestReports = getReports();

        const index = latestReports.findIndex(item =>
          item.id === report.id
        );

        if (index === -1) return;

        latestReports[index].status = statusSelect.value;
        latestReports[index].response = reply.value.trim();
        latestReports[index].updatedBy = currentUser.id;
        latestReports[index].updatedAt = new Date().toISOString();

        saveData(KEYS.reports, latestReports);

        renderReports();
        updateDashboard();

        alert("Maklum balas berjaya disimpan.");
      });

      card.appendChild(saveButton);
    }

    target.appendChild(card);
  });
}

// ========================================
// ADMIN TERBITKAN MAKLUMAT
// ========================================

$("announcementForm").addEventListener("submit", function(event) {
  event.preventDefault();

  if (!currentUser || currentUser.role !== "admin") {
    return;
  }

  const title = $("announcementTitle").value.trim();
  const body = $("announcementBody").value.trim();

  if (!title || !body) {
    alert("Sila lengkapkan maklumat.");
    return;
  }

  const announcements = getAnnouncements();

  announcements.unshift({
    id: makeReference("INFO"),
    title,
    body,
    author: currentUser.name,
    authorId: currentUser.id,
    createdAt: new Date().toISOString()
  });

  saveData(KEYS.announcements, announcements);

  this.reset();

  renderAnnouncements();
  updateDashboard();

  alert("Maklumat berjaya diterbitkan.");
});

// ========================================
// PAPAR MAKLUMAT KEPADA SEMUA STAFF
// ========================================

function renderAnnouncements() {
  const target = $("announcementList");
  target.replaceChildren();

  const announcements = getAnnouncements();

  if (announcements.length === 0) {
    target.appendChild(
      createElement("p", "empty-state", "Belum ada pengumuman.")
    );
    return;
  }

  announcements.forEach(info => {
    const card = createElement("article", "record-card");

    addText(card, "h3", info.title);
    addText(card, "p", info.body);
    addText(
      card,
      "p",
      "Diterbitkan oleh: " + info.author + " (" + info.authorId + ")",
      "record-meta"
    );
    addText(card, "p", formatDate(info.createdAt), "record-meta");

    target.appendChild(card);
  });
}

// ========================================
// ADMIN CIPTA AKAUN STAFF
// ========================================

$("createStaffForm").addEventListener("submit", function(event) {
  event.preventDefault();

  if (!currentUser || currentUser.role !== "admin") {
    alert("Hanya Admin boleh mencipta akaun staff.");
    return;
  }

  const accounts = getStaff();

  const name = $("staffName").value.trim();
  const position = $("staffPosition").value.trim();
  const department = $("staffDepartment").value.trim();
  const email = $("staffEmail").value.trim();
  const password = $("staffPassword").value;

  if (!name || !position || !department || !email || !password) {
    alert("Sila lengkapkan semua ruangan.");
    return;
  }

  if (password.length < 6) {
    alert("Kata laluan mestilah sekurang-kurangnya 6 aksara.");
    return;
  }

  const emailExists = accounts.some(account =>
    account.email.toLowerCase() === email.toLowerCase()
  );

  if (emailExists) {
    alert("E-mel ini telah digunakan.");
    return;
  }

  const highestNumber = accounts.reduce((highest, account) => {
    const number = Number(account.id.replace("BKMV", ""));
    return Math.max(highest, number || 0);
  }, 0);

  const staffID = "BKMV" +
    String(highestNumber + 1).padStart(3, "0");

  const newStaff = {
    id: staffID,
    name,
    position,
    department,
    email,
    password,
    createdBy: currentUser.id
  };

  accounts.push(newStaff);
  saveData(KEYS.staff, accounts);

  $("createdAccount").textContent =
    "Akaun berjaya dicipta. ID Staff: " + staffID +
    ". Berikan ID dan kata laluan sementara kepada staff.";

  $("createdAccount").classList.remove("hidden");

  this.reset();

  renderStaffList();
  updateDashboard();
});

// ========================================
// SENARAI STAFF
// ========================================

function renderStaffList() {
  const target = $("staffList");
  target.replaceChildren();

  if (!currentUser || currentUser.role !== "admin") {
    return;
  }

  const accounts = getStaff();

  if (accounts.length === 0) {
    target.appendChild(
      createElement("p", "empty-state", "Belum ada akaun staff.")
    );
    return;
  }

  accounts.forEach(staff => {
    const card = createElement("article", "record-card");

    addText(card, "h3", staff.name);
    addText(card, "p", "ID: " + staff.id);
    addText(card, "p", "Jawatan: " + staff.position);
    addText(card, "p", "Bahagian: " + staff.department);
    addText(card, "p", "E-mel: " + staff.email);
    addText(card, "p", "Dicipta oleh: " + staff.createdBy, "record-meta");

    target.appendChild(card);
  });
}

// ========================================
// BUTANG UTAMA
// ========================================

$("homeLoginButton").addEventListener("click", showLogin);
$("heroLoginButton").addEventListener("click", showLogin);
$("backHomeButton").addEventListener("click", showHome);
$("logoutButton").addEventListener("click", logout);

// PAPAR HALAMAN UTAMA
showHome();
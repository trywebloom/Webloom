import { initializeApp, getApps } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

const config = {
  apiKey: "AIzaSyB3dqxFNuQeLmeCbavhpWnIS45ZDmX9CLg",
  authDomain: "webloom-12176.firebaseapp.com",
  projectId: "webloom-12176",
  appId: "1:206863477946:web:8a441b3d870cd76d4f6683"
};

const app = getApps().find(x => x.name === "[DEFAULT]") || initializeApp(config);
const auth = getAuth(app);
const statuses = [
  ["new", "New"],
  ["reviewing", "Reviewing"],
  ["in_progress", "In progress"],
  ["completed", "Completed"],
  ["rejected", "Rejected"]
];
let inquiries = [];
let activeFilter = "all";
let searchTerm = "";

const api = async (path, options = {}) => {
  const user = auth.currentUser;
  if (!user) throw new Error("Please sign in again.");
  const token = await user.getIdToken();
  const response = await fetch(path, {
    ...options,
    headers: {
      authorization: "Bearer " + token,
      "content-type": "application/json",
      ...(options.headers || {})
    }
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Request failed");
  return data;
};

const esc = value => String(value ?? "").replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]));

function toast(message) {
  const element = document.getElementById("admin-toast");
  if (element) {
    element.textContent = message;
    element.classList.remove("hidden");
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => element.classList.add("hidden"), 3200);
  } else {
    alert(message);
  }
}

function dateLabel(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString([], {
    day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit"
  });
}

function statusOptions(selected) {
  return statuses.map(([value, label]) =>
    '<option value="' + value + '"' + (value === selected ? " selected" : "") + '>' + label + '</option>'
  ).join("");
}

function setupInquiryControls() {
  const section = document.getElementById("inquiries");
  const tableWrap = section?.querySelector(".overflow-x-auto");
  if (!section || !tableWrap || document.getElementById("inquiry-search")) return;

  const controls = document.createElement("div");
  controls.className = "flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between";
  controls.innerHTML = `
    <label class="flex-1">
      <span class="sr-only">Search inquiries</span>
      <input id="inquiry-search" type="search" placeholder="Search by client email, title or service…"
        class="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-4 py-3 text-sm focus:border-light-primary focus:outline-none">
    </label>
    <span id="inquiry-count" class="font-mono text-mono-sm text-light-on-surface-variant"></span>`;
  tableWrap.parentNode.insertBefore(controls, tableWrap);

  const filterGroup = section.querySelector('[aria-label="Filter inquiries by status"]');
  if (filterGroup) {
    filterGroup.innerHTML = [
      ["all", "All"], ...statuses.map(([value, label]) => [value, label])
    ].map(([value, label], index) =>
      '<button type="button" data-status="' + value + '" aria-pressed="' + (index === 0) +
      '" class="inquiry-filter-btn rounded-full px-gutter-md py-gutter-xs font-label text-label-sm ' +
      (index === 0 ? "bg-light-primary text-light-on-primary" : "bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant") +
      ' transition-colors">' + label + '</button>'
    ).join("");
    filterGroup.addEventListener("click", event => {
      const button = event.target.closest("[data-status]");
      if (!button) return;
      activeFilter = button.dataset.status;
      filterGroup.querySelectorAll("[data-status]").forEach(item => {
        const active = item === button;
        item.setAttribute("aria-pressed", String(active));
        item.classList.toggle("bg-light-primary", active);
        item.classList.toggle("text-light-on-primary", active);
        item.classList.toggle("bg-light-surface-container-low", !active);
      });
      renderInquiries();
    });
  }

  controls.querySelector("#inquiry-search").addEventListener("input", event => {
    searchTerm = event.target.value.trim().toLowerCase();
    renderInquiries();
  });
}

function renderInquiries() {
  const body = document.getElementById("inquiry-rows");
  if (!body) return;

  const filtered = inquiries.filter(item => {
    const statusMatch = activeFilter === "all" || (item.status || "new") === activeFilter;
    const haystack = [item.client_email, item.title, item.service, item.description]
      .join(" ").toLowerCase();
    return statusMatch && haystack.includes(searchTerm);
  });

  const count = document.getElementById("inquiry-count");
  if (count) count.textContent = filtered.length + " of " + inquiries.length + " inquiries";

  body.innerHTML = filtered.map(item => {
    const id = esc(item.id);
    const status = item.status || "new";
    return `
      <tr class="border-b border-light-outline-variant align-top">
        <td class="py-4 pr-3">
          <div class="font-semibold text-light-on-surface break-all">${esc(item.client_email || "Unknown client")}</div>
          <div class="mt-1 text-xs text-light-on-surface-variant">${esc(item.firebase_uid || "")}</div>
        </td>
        <td class="py-4 px-3">
          <div class="font-semibold text-light-on-surface">${esc(item.title || "Untitled inquiry")}</div>
          <div class="mt-1 text-xs text-light-on-surface-variant">${esc(item.service || "Service not specified")}</div>
        </td>
        <td class="py-4 px-3">
          <select data-status-select="${id}" aria-label="Status for ${esc(item.title)}"
            class="max-w-full rounded-lg border border-light-outline-variant bg-white p-2 text-sm">
            ${statusOptions(status)}
          </select>
          <button type="button" data-save-status="${id}"
            class="mt-2 block rounded-full border border-light-outline-variant px-3 py-1.5 text-xs hover:border-light-primary">Save status</button>
        </td>
        <td class="py-4 pl-3 text-right text-xs text-light-on-surface-variant whitespace-nowrap">${esc(dateLabel(item.created_at))}</td>
      </tr>
      <tr class="border-b border-light-outline-variant">
        <td colspan="4" class="pb-5 pt-2">
          <details class="rounded-lg bg-light-surface-container-low p-4">
            <summary class="cursor-pointer font-semibold text-sm text-light-primary">View details &amp; internal notes</summary>
            <div class="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
              <div><div class="text-xs uppercase tracking-wide text-light-on-surface-variant">Budget</div><div class="mt-1">${esc(item.budget || "Not provided")}</div></div>
              <div><div class="text-xs uppercase tracking-wide text-light-on-surface-variant">Timeline</div><div class="mt-1">${esc(item.timeline || "Not provided")}</div></div>
              <div><div class="text-xs uppercase tracking-wide text-light-on-surface-variant">Received</div><div class="mt-1">${esc(dateLabel(item.created_at))}</div></div>
            </div>
            <div class="mt-4">
              <div class="text-xs uppercase tracking-wide text-light-on-surface-variant">Project description</div>
              <p class="mt-2 whitespace-pre-wrap break-words text-sm text-light-on-surface">${esc(item.description || "No description supplied.")}</p>
            </div>
            <div class="mt-4">
              <label class="block text-xs uppercase tracking-wide text-light-on-surface-variant" for="admin-note-${id}">Private admin notes</label>
              <textarea id="admin-note-${id}" data-note="${id}" rows="3" maxlength="5000"
                placeholder="Add internal context, follow-ups or decisions…"
                class="mt-2 w-full rounded-lg border border-light-outline-variant bg-white p-3 text-sm focus:border-light-primary focus:outline-none">${esc(item.admin_notes || "")}</textarea>
              <button type="button" data-save-note="${id}"
                class="mt-2 rounded-full bg-light-primary px-4 py-2 text-xs font-semibold text-white hover:opacity-90">Save private note</button>
            </div>
          </details>
        </td>
      </tr>`;
  }).join("") || '<tr><td colspan="4" class="py-8 text-center text-sm text-light-on-surface-variant">No inquiries match this search.</td></tr>';
}

async function saveInquiryField(id, field, value, button) {
  const original = button.textContent;
  button.disabled = true;
  button.textContent = "Saving…";
  try {
    const result = await api("/api/admin/inquiries/" + encodeURIComponent(id), {
      method: "PATCH",
      body: JSON.stringify({ [field]: value })
    });
    const updated = result.inquiry;
    const index = inquiries.findIndex(item => String(item.id) === String(id));
    if (index !== -1 && updated) inquiries[index] = { ...inquiries[index], ...updated };
    else if (index !== -1) inquiries[index][field] = value;
    toast(field === "status" ? "Inquiry status updated." : "Private note saved.");
    renderInquiries();
  } catch (error) {
    toast(error.message);
    button.disabled = false;
    button.textContent = original;
  }
}

onAuthStateChanged(auth, async user => {
  if (!user) {
    location.replace("../login/login.html");
    return;
  }

  try {
    const me = await api("/api/me");
    if (me.profile.role !== "admin") {
      location.replace("../client_dashboard/index.html");
      return;
    }

    setupInquiryControls();
    const data = await api("/api/admin/inquiries");
    inquiries = data.inquiries || [];
    renderInquiries();

    document.getElementById("inquiry-rows")?.addEventListener("click", event => {
      const statusButton = event.target.closest("[data-save-status]");
      const noteButton = event.target.closest("[data-save-note]");
      if (statusButton) {
        const id = statusButton.dataset.saveStatus;
        const select = document.querySelector('[data-status-select="' + CSS.escape(id) + '"]');
        if (select) saveInquiryField(id, "status", select.value, statusButton);
      }
      if (noteButton) {
        const id = noteButton.dataset.saveNote;
        const textarea = document.querySelector('[data-note="' + CSS.escape(id) + '"]');
        if (textarea) saveInquiryField(id, "admin_notes", textarea.value, noteButton);
      }
    });
  } catch (error) {
    toast(error.message);
  }
});

document.querySelectorAll('a[href="../login/login.html"]').forEach(link => {
  if (/sign out/i.test(link.textContent)) {
    link.addEventListener("click", async event => {
      event.preventDefault();
      await signOut(auth);
      location.href = "../login/login.html";
    });
  }
});

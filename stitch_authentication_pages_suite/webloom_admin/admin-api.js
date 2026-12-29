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
  } else {
    alert(message);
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

    const data = await api("/api/admin/inquiries");
    const inquiries = data.inquiries || [];
    const body = document.getElementById("inquiry-rows");

    if (!body) {
      toast("Admin page is missing its inquiry table.");
      return;
    }

    body.innerHTML = inquiries.map(item =>
      '<tr><td>' + esc(item.client_email) +
      '</td><td>' + esc(item.title) +
      '</td><td>' + esc(item.service) +
      '</td><td><select data-id="' + esc(item.id) + '" class="border rounded p-2">' +
      '<option value="new">New</option><option value="reviewing">Reviewing</option>' +
      '<option value="in_progress">In progress</option><option value="completed">Completed</option>' +
      '<option value="rejected">Rejected</option></select></td>' +
      '<td><button data-save="' + esc(item.id) + '" class="rounded-full px-3 py-2 border">Save</button></td></tr>'
    ).join("") || '<tr><td colspan="5">No inquiries yet.</td></tr>';

    for (const item of inquiries) {
      const select = body.querySelector('select[data-id="' + CSS.escape(String(item.id)) + '"]');
      if (select) select.value = item.status || "new";
    }

    body.querySelectorAll("[data-save]").forEach(button => {
      button.addEventListener("click", async () => {
        const id = button.dataset.save;
        const select = body.querySelector('select[data-id="' + CSS.escape(id) + '"]');
        try {
          await api("/api/admin/inquiries/" + encodeURIComponent(id), {
            method: "PATCH",
            body: JSON.stringify({ status: select.value })
          });
          toast("Inquiry updated.");
        } catch (error) {
          toast(error.message);
        }
      });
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

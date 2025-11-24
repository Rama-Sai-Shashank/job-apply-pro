// Load saved profile when popup opens
document.addEventListener("DOMContentLoaded", () => {
  chrome.storage.sync.get("jobApplyProfile", (data) => {
    if (data.jobApplyProfile) {
      const p = data.jobApplyProfile;
      document.getElementById("fullName").value = p.fullName || "";
      document.getElementById("email").value = p.email || "";
      document.getElementById("phone").value = p.phone || "";
      document.getElementById("location").value = p.location || "";
      document.getElementById("linkedin").value = p.linkedin || "";
      document.getElementById("portfolio").value = p.portfolio || "";
      document.getElementById("headline").value = p.headline || "";
      document.getElementById("skills").value = p.skills || "";
      document.getElementById("summary").value = p.summary || "";
    }
  });
});

function showStatus(msg, isError = false) {
  const statusEl = document.getElementById("status");
  statusEl.textContent = msg;
  statusEl.style.color = isError ? "#f97373" : "#a3e635";
}

// Save profile
document.getElementById("saveBtn").addEventListener("click", () => {
  const profile = {
    fullName: document.getElementById("fullName").value.trim(),
    email: document.getElementById("email").value.trim(),
    phone: document.getElementById("phone").value.trim(),
    location: document.getElementById("location").value.trim(),
    linkedin: document.getElementById("linkedin").value.trim(),
    portfolio: document.getElementById("portfolio").value.trim(),
    headline: document.getElementById("headline").value.trim(),
    skills: document.getElementById("skills").value.trim(),
    summary: document.getElementById("summary").value.trim()
  };

  chrome.storage.sync.set({ jobApplyProfile: profile }, () => {
    showStatus("Profile saved ✅");
    setTimeout(() => showStatus(""), 2000);
  });
});

// Ask content script to autofill
document.getElementById("fillBtn").addEventListener("click", () => {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (!tabs || !tabs[0]) {
      showStatus("No active tab found", true);
      return;
    }

    chrome.tabs.sendMessage(
      tabs[0].id,
      { type: "JOB_APPLY_PRO_AUTOFILL" },
      (response) => {
        if (chrome.runtime.lastError) {
          showStatus("Cannot access this page. Try a normal job form.", true);
          return;
        }
        if (response && response.status === "ok") {
          showStatus("Attempted to autofill form ✅");
        } else {
          showStatus("No suitable fields found on this page.", true);
        }
      }
    );
  });
});

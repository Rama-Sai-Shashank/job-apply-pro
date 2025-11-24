// Utility: safely set value & trigger events
function setFieldValue(el, value) {
  if (!el || !value) return;

  const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
    window.HTMLInputElement.prototype,
    "value"
  )?.set;

  if (nativeInputValueSetter) {
    nativeInputValueSetter.call(el, value);
  } else {
    el.value = value;
  }

  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
}

function findField(selectors) {
  for (const sel of selectors) {
    const el = document.querySelector(sel);
    if (el) return el;
  }
  return null;
}

function findFieldByNameContains(keywords = []) {
  const inputs = Array.from(
    document.querySelectorAll("input, textarea")
  );
  const lowerKeywords = keywords.map((k) => k.toLowerCase());

  for (const input of inputs) {
    const name = (input.name || "").toLowerCase();
    const id = (input.id || "").toLowerCase();
    const placeholder = (input.placeholder || "").toLowerCase();

    if (
      lowerKeywords.some(
        (k) => name.includes(k) || id.includes(k) || placeholder.includes(k)
      )
    ) {
      return input;
    }
  }
  return null;
}

function autofillForm(profile) {
  if (!profile) return false;

  // Full Name
  const nameField =
    findField([
      "input[name='fullName']",
      "input[name='FullName']",
      "input[name='name']",
      "input#name"
    ]) ||
    findFieldByNameContains(["full", "name", "candidate"]);
  setFieldValue(nameField, profile.fullName);

  // Email
  const emailField =
    findField(["input[type='email']", "input[name*='email']"]) ||
    findFieldByNameContains(["email"]);
  setFieldValue(emailField, profile.email);

  // Phone
  const phoneField =
    findField([
      "input[type='tel']",
      "input[name*='phone']",
      "input[name*='mobile']"
    ]) || findFieldByNameContains(["phone", "mobile", "contact"]);
  setFieldValue(phoneField, profile.phone);

  // Location
  const locationField =
    findField(["input[name*='location']", "input[name*='city']"]) ||
    findFieldByNameContains(["location", "city", "place"]);
  setFieldValue(locationField, profile.location);

  // LinkedIn
  const linkedinField =
    findField(["input[name*='linkedin']", "input[id*='linkedin']"]) ||
    findFieldByNameContains(["linkedin"]);
  setFieldValue(linkedinField, profile.linkedin);

  // Portfolio
  const portfolioField =
    findField(["input[name*='portfolio']", "input[name*='website']"]) ||
    findFieldByNameContains(["portfolio", "website", "github"]);
  setFieldValue(portfolioField, profile.portfolio);

  // Headline / Title
  const headlineField =
    findField([
      "input[name*='headline']",
      "input[name*='title']",
      "input[name*='position']"
    ]) || findFieldByNameContains(["headline", "title", "position"]);
  setFieldValue(headlineField, profile.headline);

  // Summary / Cover Letter
  const summaryField =
    findField([
      "textarea[name*='summary']",
      "textarea[name*='about']",
      "textarea[name*='cover']",
      "textarea[name*='motivation']"
    ]) ||
    findFieldByNameContains(["summary", "about", "cover", "motivation"]);
  setFieldValue(summaryField, profile.summary);

  // Skills
  const skillsField =
    findField(["textarea[name*='skills']", "input[name*='skills']"]) ||
    findFieldByNameContains(["skills", "skill"]);
  setFieldValue(skillsField, profile.skills);

  return true;
}

// Listen for message from popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "JOB_APPLY_PRO_AUTOFILL") {
    chrome.storage.sync.get("jobApplyProfile", (data) => {
      const profile = data.jobApplyProfile;
      const ok = autofillForm(profile);
      sendResponse({ status: ok ? "ok" : "no-fields" });
    });
    // Return true to indicate async response
    return true;
  }
});

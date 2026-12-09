/*  editor.js  */

const medalEl = document.getElementById("medal");
const textInput = document.getElementById("text-input");
const saveBtn = document.getElementById("save-btn");
const shareBox = document.getElementById("share-box");
const shareLink = document.getElementById("share-link");
const copyBtn = document.getElementById("copy-btn");
const shareBtn = document.getElementById("share-btn");
const statusEl = document.getElementById("status");

const state = { ribbon: 0, obverse: 0, decoration: 0, text: "", recipient: "", sender: "" };

textInput.maxLength = MAX_TEXT_LENGTH;

const recipientInput = document.getElementById("recipient-input");
const senderInput = document.getElementById("sender-name-input");
recipientInput.maxLength = MAX_NAME_LENGTH;
senderInput.maxLength = MAX_NAME_LENGTH;

recipientInput.addEventListener("input", () => { state.recipient = recipientInput.value.trim(); });
senderInput.addEventListener("input", () => { state.sender = senderInput.value.trim(); });

function refresh() {
  renderMedal(medalEl, state);

  document.querySelectorAll(".picker").forEach((picker) => {
    const key = picker.dataset.key;
    picker.querySelector(".count").textContent =
      `${state[key] + 1} / ${OPTIONS[key].length}`;
  });
}

document.querySelectorAll(".picker").forEach((picker) => {
  const key = picker.dataset.key;
  const total = OPTIONS[key].length;

  picker.querySelector(".prev").addEventListener("click", () => {
    state[key] = (state[key] - 1 + total) % total;
    refresh();
  });
  picker.querySelector(".next").addEventListener("click", () => {
    state[key] = (state[key] + 1) % total;
    refresh();
  });
});

textInput.addEventListener("input", () => {
  state.text = textInput.value;
  refresh();
});

function buildLink() {
  const viewUrl = new URL("view.html", window.location.href);
  viewUrl.search = paramsFromState(state).toString();
  return viewUrl.toString();
}

saveBtn.addEventListener("click", () => {
  shareLink.value = buildLink();
  shareBox.hidden = false;
  statusEl.textContent = "";
  shareLink.select();
});

copyBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(shareLink.value);
    statusEl.textContent = "link copied!";
  } catch {
    shareLink.select();
    statusEl.textContent = "Press Ctrl/Cmd+C to copy the link.";
  }
});

// mobile
if (navigator.share) {
  shareBtn.hidden = false;
  shareBtn.addEventListener("click", () => {
    navigator
      .share({ title: "I made you a medal!", url: shareLink.value })
      .catch(() => {});
  });
}

refresh();

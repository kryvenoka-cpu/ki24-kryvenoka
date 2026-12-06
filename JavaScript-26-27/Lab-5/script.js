const form = document.getElementById("request-form");
const urlInput = document.getElementById("url-input");
const submitBtn = document.getElementById("submit-btn");
const statusEl = document.getElementById("status");
const resultEl = document.getElementById("result");

const SLOW_DELAY_MS = 2000;

function isValidHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function showResult(text, isError = false) {
  resultEl.textContent = text;
  resultEl.classList.toggle("error", isError);
}

async function sendRequest(url) {
  submitBtn.disabled = true;
  showResult("");
  statusEl.textContent = "Надсилання запиту";

  // Таймер лише змінює повідомлення і не затримує fetch
  const slowTimer = setTimeout(() => {
    statusEl.textContent = "Це займає довше, ніж зазвичай";
  }, SLOW_DELAY_MS);

  try {
    const response = await fetch(url, { method: "GET" });
    const body = await response.text();

    if (response.ok) {
      showResult(`HTTP ${response.status} ${response.statusText}\n\n${body}`);
    } else {
      // fetch не кидає помилку для 4xx/5xx — перевіряємо вручну
      showResult(
        `Помилка HTTP ${response.status} ${response.statusText}\n\n${body}`,
        true
      );
    }
  } catch (error) {
    // Мережева помилка: офлайн, DNS, CORS тощо
    showResult(
      `Помилка мережі: не вдалося виконати запит (${error.message})`,
      true
    );
  } finally {
    clearTimeout(slowTimer);
    statusEl.textContent = "";
    submitBtn.disabled = false;
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault(); // без перезавантаження сторінки

  if (submitBtn.disabled) return;

  const url = urlInput.value.trim();
  if (!url || !isValidHttpUrl(url)) {
    showResult("Введіть коректну адресу, що починається з http:// або https://", true);
    return;
  }

  sendRequest(url);
});

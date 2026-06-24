const { MAX_CHARS, cleanMessage } = TextCleaner;

const form = document.querySelector("#textForm");
const toNumber = document.querySelector("#toNumber");
const messageInput = document.querySelector("#messageInput");
const counter = document.querySelector("#counter");
const previewCount = document.querySelector("#previewCount");
const previewBubble = document.querySelector("#previewBubble");
const sendResult = document.querySelector("#sendResult");
const cleanButton = document.querySelector("#cleanButton");
const cleanStatus = document.querySelector("#cleanStatus");
const sampleButtons = document.querySelectorAll(".sample-button");
const copySampleButtons = document.querySelectorAll(".copy-sample-button");

function updateUi() {
	const length = messageInput.value.length;
	counter.textContent = `${length} / ${MAX_CHARS}`;
	previewCount.textContent = `${length} chars`;
	counter.classList.toggle("is-warn", length > MAX_CHARS * 0.9);

	previewBubble.innerHTML = messageInput.value
		? messageInput.value
			.replace(/&/g, "&amp;")
			.replace(/</g, "&lt;")
			.replace(/>/g, "&gt;")
			.replace(/"/g, "&quot;")
			.replace(/https?:\/\/[^\s<>"']+/g, (url) => {
				const cleanUrl = url.replace(/[),.;!?]+$/, "");
				const trailing = url.slice(cleanUrl.length);
				return `<a href="${cleanUrl}" target="_blank" rel="noreferrer">${cleanUrl}</a>${trailing}`;
			})
			.replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, (email) => `<a href="mailto:${email}">${email}</a>`)
			.replace(/(^|[\s(])(\+?\d[\d\s().-]{7,}\d)\b/g, (match, prefix, phone) => `${prefix}<a href="tel:${phone.replace(/[^\d+]/g, "")}">${phone}</a>`)
			.replace(/\n/g, "<br>")
		: "Your cleaned text will appear here.";
}

async function sendTextMock(payload) {
	await new Promise((resolve) => setTimeout(resolve, 450));

	return {
		ok: true,
		provider: "twilio-mock",
		messageSid: `SM_MOCK_${Date.now()}`,
		queuedAt: new Date().toISOString(),
		...payload
	};
}

messageInput.addEventListener("paste", (event) => {
	const html = event.clipboardData?.getData("text/html");
	const text = event.clipboardData?.getData("text/plain");

	if (!html && !text) {
		return;
	}

	event.preventDefault();
	const cleaned = cleanMessage(html || text, Boolean(html));
	const start = messageInput.selectionStart;
	const end = messageInput.selectionEnd;
	const next = `${messageInput.value.slice(0, start)}${cleaned}${messageInput.value.slice(end)}`.slice(0, MAX_CHARS);
	messageInput.value = next;
	messageInput.setSelectionRange(Math.min(start + cleaned.length, next.length), Math.min(start + cleaned.length, next.length));
	updateUi();
	cleanStatus.textContent = html ? "Pasted HTML was stripped; links are plain URLs." : "Pasted text cleaned.";
});

messageInput.addEventListener("input", () => {
	if (messageInput.value.length > MAX_CHARS) {
		messageInput.value = messageInput.value.slice(0, MAX_CHARS);
	}

	updateUi();
});

cleanButton.addEventListener("click", () => {
	const current = messageInput.value;
	messageInput.value = cleanMessage(current);
	cleanStatus.textContent = messageInput.value.length === current.length ? "Message already looks clean." : "HTML stripped and links preserved.";
	updateUi();
});

sampleButtons.forEach((button) => {
	button.addEventListener("click", () => {
		const sample = button.closest(".sample-item").querySelector(".sample-code").textContent;
		messageInput.value = sample.slice(0, MAX_CHARS);
		cleanStatus.textContent = "Sample loaded. Clean it or send to run the mock flow.";
		messageInput.focus();
		updateUi();
	});
});

copySampleButtons.forEach((button) => {
	button.addEventListener("click", async () => {
		const sample = button.closest(".sample-item").querySelector(".sample-code").textContent;

		try {
			await navigator.clipboard.writeText(sample);
			cleanStatus.textContent = "Sample copied to clipboard.";
		} catch {
			cleanStatus.textContent = "Clipboard copy was blocked. Select the sample text to copy it manually.";
		}
	});
});

form.addEventListener("submit", async (event) => {
	event.preventDefault();
	const current = messageInput.value;
	messageInput.value = cleanMessage(current);
	cleanStatus.textContent = messageInput.value.length === current.length ? "Message already looks clean." : "HTML stripped and links preserved.";
	updateUi();

	const payload = {
		to: toNumber.value.trim(),
		body: messageInput.value,
		characters: messageInput.value.length
	};

	sendResult.textContent = "Sending mock text...";
	const result = await sendTextMock(payload);
	sendResult.textContent = JSON.stringify(result, null, 2);
	cleanStatus.textContent = "Mock text sent.";
});

updateUi();

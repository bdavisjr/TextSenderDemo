const MAX_CHARS = 500;

const form = document.querySelector("#textForm");
const toNumber = document.querySelector("#toNumber");
const messageInput = document.querySelector("#messageInput");
const counter = document.querySelector("#counter");
const previewCount = document.querySelector("#previewCount");
const previewBubble = document.querySelector("#previewBubble");
const sendResult = document.querySelector("#sendResult");
const cleanButton = document.querySelector("#cleanButton");
const cleanStatus = document.querySelector("#cleanStatus");

function cleanMessage(value, isHtml = /<\/?[a-z][\s\S]*>/i.test(value)) {
	const collapseWhitespace = (text) => text
		.replace(/\r/g, "")
		.replace(/[ \t]+\n/g, "\n")
		.replace(/\n{3,}/g, "\n\n")
		.replace(/[ \t]{2,}/g, " ")
		.trim();

	if (!isHtml) {
		return collapseWhitespace(value).slice(0, MAX_CHARS);
	}

	const doc = new DOMParser().parseFromString(value, "text/html");
	const blockTags = ["p", "div", "section", "article", "header", "footer", "li", "tr", "h1", "h2", "h3", "h4", "h5", "h6"];
	doc.querySelectorAll("script, style, template, iframe, object, svg").forEach((node) => node.remove());

	function walk(node) {
		if (node.nodeType === Node.TEXT_NODE) {
			return node.textContent || "";
		}

		if (node.nodeType !== Node.ELEMENT_NODE) {
			return "";
		}

		const tag = node.tagName.toLowerCase();

		if (tag === "br") {
			return "\n";
		}

		const children = Array.from(node.childNodes).map(walk).join("");

		if (tag === "a") {
			const rawHref = node.getAttribute("href") || "";
			let href = rawHref;

			if (rawHref && !rawHref.startsWith("#") && !rawHref.startsWith("mailto:") && !rawHref.startsWith("tel:")) {
				try {
					href = new URL(rawHref, window.location.href).href;
				} catch {
					href = rawHref;
				}
			}

			const label = collapseWhitespace(children);

			if (!href) {
				return label;
			}

			if (!label || label === href) {
				return href;
			}

			return `${label} ${href}`;
		}

		if (blockTags.includes(tag)) {
			const prefix = tag === "li" ? "- " : "";
			return `\n${prefix}${children}\n`;
		}

		return children;
	}

	return collapseWhitespace(walk(doc.body)).slice(0, MAX_CHARS);
}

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

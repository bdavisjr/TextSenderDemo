const TextCleaner = (() => {
	const MAX_CHARS = 500;
	const blockTags = ["p", "div", "section", "article", "header", "footer", "li", "tr", "h1", "h2", "h3", "h4", "h5", "h6"];

	function collapseWhitespace(text) {
		return text
			.replace(/\r/g, "")
			.replace(/[ \t]+\n/g, "\n")
			.replace(/\n{3,}/g, "\n\n")
			.replace(/[ \t]{2,}/g, " ")
			.trim();
	}

	function htmlToText(html) {
		const doc = new DOMParser().parseFromString(html, "text/html");
		doc.querySelectorAll("script, style, template, iframe, object, svg").forEach((node) => node.remove());

		return collapseWhitespace(walkHtmlNode(doc.body));
	}

	function walkHtmlNode(node) {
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

		const children = Array.from(node.childNodes).map(walkHtmlNode).join("");

		if (tag === "a") {
			const rawHref = node.getAttribute("href") || "";
			let href = rawHref;

			if (rawHref.startsWith("tel:")) {
				href = rawHref.slice(4);
			} else if (rawHref.startsWith("mailto:")) {
				href = rawHref.slice(7).split("?")[0];
			} else if (rawHref && !rawHref.startsWith("#")) {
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

	function cleanMessage(value, isHtml = /<\/?[a-z][\s\S]*>/i.test(value)) {
		const cleaned = isHtml ? htmlToText(value) : collapseWhitespace(value);
		return cleaned.slice(0, MAX_CHARS);
	}

	return {
		MAX_CHARS,
		cleanMessage,
		htmlToText
	};
})();

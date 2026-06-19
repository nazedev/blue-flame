const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api/chat";

export const sendMessage = async (
	prompt,
	history,
	model,
	files = [],
	onUpdate = null,
) => {
	const formData = new FormData();
	formData.append("prompt", prompt);
	formData.append("history", JSON.stringify(history));
	formData.append("model", model);

	if (files && files.length > 0) {
		files.forEach((file) => {
			formData.append("files", file);
		});
	}

	const response = await fetch(API_URL, {
		method: "POST",
		body: formData,
	});

	if (!response.ok) {
		if (response.status === 429) {
			throw new Error(
				"Terlalu banyak permintaan (Rate Limit: Maksimal 10 chat per menit). Silakan coba lagi nanti.",
			);
		}
		const errorData = await response.json().catch(() => ({}));
		throw new Error(errorData.error || "Terjadi kesalahan pada server.");
	}

	const reader = response.body.getReader();
	const decoder = new TextDecoder("utf-8");
	let aiText = "";
	let buffer = "";

	while (true) {
		const { value, done } = await reader.read();
		if (done) break;

		buffer += decoder.decode(value, { stream: true });
		const lines = buffer.split("\n");

		buffer = lines.pop() || "";

		for (const line of lines) {
			if (line.trim() === "") continue;
			if (line.startsWith("data: ")) {
				const dataStr = line.slice(6).trim();
				if (dataStr === "[DONE]") break;

				try {
					const data = JSON.parse(dataStr);
					if (data.text) {
						aiText += data.text;
						if (onUpdate) onUpdate(aiText);
					}
				} catch (e) {
					console.error("SSE parse error", e, dataStr);
				}
			}
		}
	}

	return aiText;
};

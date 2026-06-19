const express = require("express");
const router = express.Router();
const multer = require("multer");
const OpenAI = require("openai");
const fs = require("fs");
const path = require("path");

const uploadDir = path.join(__dirname, "../tmp");
if (!fs.existsSync(uploadDir)) {
	fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = multer({ dest: uploadDir });

const apiKey = process.env.NAI_API_KEY || process.env.NEOSANTARA_API_KEY;

const client = new OpenAI({
	apiKey: apiKey || "MISSING_API_KEY",
	baseURL: "https://api.neosantara.xyz/v1",
});

router.post("/", upload.array("files", 10), async (req, res) => {
	try {
		const { prompt, history, model } = req.body;
		const files = req.files || [];

		if (!apiKey) {
			return res
				.status(500)
				.json({ error: "API key is not configured on the server." });
		}

		let parsedHistory = [];
		if (history) {
			try {
				parsedHistory = JSON.parse(history);
			} catch (e) {
				console.error("Failed to parse history", e);
			}
		}

		const messages = parsedHistory.map((msg) => ({
			role: msg.role === "user" ? "user" : "assistant",
			content: msg.content,
		}));

		let currentMessageContent = prompt || "";

		if (files.length > 0) {
			currentMessageContent = [];
			if (prompt) {
				currentMessageContent.push({ type: "text", text: prompt });
			} else {
				currentMessageContent.push({
					type: "text",
					text: "Tolong analisis lampiran berikut.",
				});
			}

			for (const file of files) {
				const isImage = file.mimetype.startsWith("image/");
				if (isImage) {
					const base64Data = fs.readFileSync(file.path).toString("base64");
					const dataUri = `data:${file.mimetype};base64,${base64Data}`;
					currentMessageContent.push({
						type: "image_url",
						image_url: { url: dataUri },
					});
				} else {
					const uploadedFile = await client.files.create({
						purpose: "user_data",
						file: fs.createReadStream(file.path),
					});
					currentMessageContent.push({
						type: "file",
						file: { file_id: uploadedFile.id },
					});
				}
			}
		}

		const IMAGE_MODELS = [
			"imagen-4.0-fast",
			"sdxl-lightning",
			"stable-diffusion-v1-5-img2img",
			"titan-image-g1",
			"grok-imagine-image",
			"gpt-image-2",
		];

		const selectedModel = model || "gemini-3-flash";
		console.log("--- NEW REQUEST ---");
		console.log("selectedModel:", selectedModel);

		if (IMAGE_MODELS.includes(selectedModel)) {
			const userPrompt = prompt || "A beautiful abstract image";

			const imagePayload = {
				model: selectedModel,
				prompt: userPrompt,
				n: 1,
				size: "1024x1024",
			};

			if (files.length > 0) {
				const base64Data = fs.readFileSync(files[0].path).toString("base64");
				imagePayload.image = `data:${files[0].mimetype};base64,${base64Data}`;
			} else if (selectedModel.includes("img2img")) {
				res.setHeader("Content-Type", "text/event-stream");
				res.setHeader("Cache-Control", "no-cache");
				res.setHeader("Connection", "keep-alive");
				res.write(
					`data: ${JSON.stringify({ text: `⚠️ **Gagal:** Model \`${selectedModel}\` membutuhkan gambar referensi. Silakan lampirkan gambar terlebih dahulu melalui ikon penjepit kertas (kiri bawah).` })}\n\n`,
				);
				res.write("data: [DONE]\n\n");
				return res.end();
			}

			const response = await client.images.generate(imagePayload);
			let imageUrl = response.data[0].url;

			res.setHeader("Content-Type", "text/event-stream");
			res.setHeader("Cache-Control", "no-cache");
			res.setHeader("Connection", "keep-alive");
			res.write(
				`data: ${JSON.stringify({ text: `![Generated Image](${imageUrl})` })}\n\n`,
			);
			res.write("data: [DONE]\n\n");
			return res.end();
		}

		messages.push({
			role: "user",
			content: currentMessageContent,
		});

		const response = await client.chat.completions.create({
			model: selectedModel,
			messages: messages,
			stream: true,
		});

		res.setHeader("Content-Type", "text/event-stream");
		res.setHeader("Cache-Control", "no-cache");
		res.setHeader("Connection", "keep-alive");

		for await (const chunk of response) {
			const content = chunk.choices[0]?.delta?.content || "";
			if (content) {
				res.write(`data: ${JSON.stringify({ text: content })}\n\n`);
			}
		}

		res.write("data: [DONE]\n\n");
		res.end();
	} catch (error) {
		console.error("API Router Error:", error);
		if (!res.headersSent) {
			res.status(500).json({
				error:
					error.message || "An error occurred while communicating with the AI.",
			});
		} else {
			res.end();
		}
	} finally {
		if (req.files && req.files.length > 0) {
			for (const file of req.files) {
				if (fs.existsSync(file.path)) {
					try {
						fs.unlinkSync(file.path);
					} catch (err) {
						console.error("Failed to delete temp file:", err);
					}
				}
			}
		}
	}
});

module.exports = router;

import { useState, useEffect } from "react";
import { sendMessage } from "../services/api";
import localforage from "localforage";

const generateId = () => Math.random().toString(36).substring(2, 9);

export const useChat = () => {
	const [chats, setChats] = useState([]);
	const [isChatsLoaded, setIsChatsLoaded] = useState(false);

	const [projects, setProjects] = useState(() => {
		const saved = localStorage.getItem("gemini-projects");
		return saved ? JSON.parse(saved) : [];
	});
	const [activeChatId, setActiveChatId] = useState(null);
	const [isLoading, setIsLoading] = useState(false);
	const [selectedModel, setSelectedModel] = useState(() => {
		return localStorage.getItem("selected-model") || "gemini-3.5-flash";
	});

	useEffect(() => {
		localforage
			.getItem("gemini-chats")
			.then((saved) => {
				if (saved && saved.length > 0) {
					setChats(saved);
				} else {
					const oldSaved = localStorage.getItem("gemini-chats");
					if (oldSaved) {
						try {
							const parsedOld = JSON.parse(oldSaved);
							if (parsedOld.length > 0) {
								setChats(parsedOld);
								setIsChatsLoaded(true);
								return;
							}
						} catch (e) {
							console.error(e);
						}
					}

					const newChat = {
						id: generateId(),
						title: "New Chat",
						messages: [],
						isPinned: false,
						isArchived: false,
						projectId: null,
						createdAt: new Date().toISOString(),
					};
					setChats([newChat]);
					setActiveChatId(newChat.id);
				}
				setIsChatsLoaded(true);
			})
			.catch((err) => {
				console.error("Failed to load chats from localforage:", err);
				setIsChatsLoaded(true);
			});
	}, []);

	const createNewChat = () => {
		const existingEmptyChat = chats.find((c) => c.messages.length === 0);
		if (existingEmptyChat) {
			setActiveChatId(existingEmptyChat.id);
			return;
		}

		const newChat = {
			id: generateId(),
			title: "New Chat",
			messages: [],
			isPinned: false,
			isArchived: false,
			projectId: null,
			createdAt: new Date().toISOString(),
		};
		setChats((prev) => [newChat, ...prev]);
		setActiveChatId(newChat.id);
	};

	useEffect(() => {
		if (isChatsLoaded) {
			localforage
				.setItem("gemini-chats", chats)
				.catch((err) => console.error("Save error:", err));

			if (!activeChatId && chats.length > 0) {
				const unarchivedChats = chats.filter((c) => !c.isArchived);
				if (unarchivedChats.length > 0) {
					setActiveChatId(unarchivedChats[0].id);
				}
			} else if (chats.length === 0 && isChatsLoaded) {
				createNewChat();
			}
		}
	}, [chats, activeChatId, isChatsLoaded]);

	useEffect(() => {
		localStorage.setItem("gemini-projects", JSON.stringify(projects));
	}, [projects]);

	useEffect(() => {
		localStorage.setItem("selected-model", selectedModel);
	}, [selectedModel]);

	const activeChat = chats.find((c) => c.id === activeChatId) || {
		messages: [],
	};



	const deleteChat = (id) => {
		const newChats = chats.filter((c) => c.id !== id);
		setChats(newChats);
		if (activeChatId === id) {
			const unarchived = newChats.filter((c) => !c.isArchived);
			setActiveChatId(unarchived.length > 0 ? unarchived[0].id : null);
		}
	};

	const togglePinChat = (id) => {
		setChats((prev) =>
			prev.map((c) => (c.id === id ? { ...c, isPinned: !c.isPinned } : c)),
		);
	};

	const toggleArchiveChat = (id) => {
		setChats((prev) => {
			const newChats = prev.map((c) =>
				c.id === id ? { ...c, isArchived: !c.isArchived } : c,
			);
			if (id === activeChatId) {
				const target = newChats.find((c) => c.id === id);
				if (target && target.isArchived) {
					const unarchived = newChats.filter((c) => !c.isArchived);
					setActiveChatId(unarchived.length > 0 ? unarchived[0].id : null);
				}
			}
			return newChats;
		});
	};

	const updateChatProject = (chatId, projectId) => {
		setChats((prev) =>
			prev.map((c) => (c.id === chatId ? { ...c, projectId } : c)),
		);
	};

	const createProject = (name) => {
		const newProject = { id: generateId(), name };
		setProjects([...projects, newProject]);
		return newProject;
	};

	const deleteProject = (id) => {
		setProjects(projects.filter((p) => p.id !== id));
		setChats((prev) =>
			prev.map((c) => (c.projectId === id ? { ...c, projectId: null } : c)),
		);
	};

	const deleteAllUnprotectedChats = () => {
		const newChats = chats.filter(
			(c) => c.isArchived || c.isPinned || c.projectId,
		);
		setChats(newChats);

		if (!newChats.find((c) => c.id === activeChatId)) {
			const unarchived = newChats.filter((c) => !c.isArchived);
			setActiveChatId(unarchived.length > 0 ? unarchived[0].id : null);
		}
	};

	const downloadImageToBase64 = async (url) => {
		try {
			const res = await fetch(url, { mode: "cors" });
			const blob = await res.blob();
			return new Promise((resolve, reject) => {
				const reader = new FileReader();
				reader.onloadend = () => resolve(reader.result);
				reader.onerror = reject;
				reader.readAsDataURL(blob);
			});
		} catch (err) {
			console.error("CORS / Fetch error on image:", err);
			return url;
		}
	};

	const sendUserMessage = async (content, files = []) => {
		if (!content.trim() && (!files || files.length === 0)) return;

		const userMessage = {
			id: generateId(),
			role: "user",
			content,
			fileNames: files && files.length > 0 ? files.map((f) => f.name) : [],
			timestamp: new Date().toISOString(),
		};

		let chatTitle = activeChat.title;
		if (activeChat.messages.length === 0 && content) {
			chatTitle = content.substring(0, 30) + (content.length > 30 ? "..." : "");
		}

		const aiMessageId = generateId();
		const initialAiMessage = {
			id: aiMessageId,
			role: "ai",
			content: "",
			timestamp: new Date().toISOString(),
		};

		setChats((prev) =>
			prev.map((chat) =>
				chat.id === activeChatId
					? {
							...chat,
							title: chatTitle,
							messages: [...chat.messages, userMessage, initialAiMessage],
						}
					: chat,
			),
		);

		setIsLoading(true);

		try {
			const history = activeChat.messages.map((m) => ({
				role: m.role,
				content: m.content,
			}));

			let finalAiText = "";

			await sendMessage(content, history, selectedModel, files, (text) => {
				finalAiText = text;
				setChats((prev) =>
					prev.map((chat) => {
						if (chat.id === activeChatId) {
							const newMessages = chat.messages.map((m) =>
								m.id === aiMessageId ? { ...m, content: text } : m,
							);
							return { ...chat, messages: newMessages };
						}
						return chat;
					}),
				);
			});

			// Pengecekan paska-generate: Apabila ada gambar Markdown `![...](url)`
			// kita download agar browser menyimpannya dalam format Base64 secara permanen di IndexedDB (localforage)
			const imgRegex = /!\[.*?\]\((https?:\/\/[^\s)]+)\)/g;
			if (imgRegex.test(finalAiText)) {
				let updatedText = finalAiText;
				const matches = [...finalAiText.matchAll(imgRegex)];

				for (const match of matches) {
					const originalUrl = match[1];
					const base64 = await downloadImageToBase64(originalUrl);
					updatedText = updatedText.replace(originalUrl, base64);
				}

				// Update state dengan base64
				setChats((prev) =>
					prev.map((chat) => {
						if (chat.id === activeChatId) {
							const newMessages = chat.messages.map((m) =>
								m.id === aiMessageId ? { ...m, content: updatedText } : m,
							);
							return { ...chat, messages: newMessages };
						}
						return chat;
					}),
				);
			}
		} catch (error) {
			const errorMessage = {
				id: generateId(),
				role: "error",
				content: error.message,
				timestamp: new Date().toISOString(),
			};
			setChats((prev) =>
				prev.map((chat) =>
					chat.id === activeChatId
						? { ...chat, messages: [...chat.messages, errorMessage] }
						: chat,
				),
			);
		} finally {
			setIsLoading(false);
		}
	};

	const deleteMessage = (messageId) => {
		setChats((prev) =>
			prev.map((chat) => {
				if (chat.id === activeChatId) {
					return {
						...chat,
						messages: chat.messages.filter((m) => m.id !== messageId),
					};
				}
				return chat;
			}),
		);
	};

	const retryMessage = async (messageId) => {
		const chat = chats.find((c) => c.id === activeChatId);
		if (!chat) return;
		const msgIndex = chat.messages.findIndex((m) => m.id === messageId);
		if (msgIndex === -1) return;

		const msg = chat.messages[msgIndex];

		let userMsgIndex = msgIndex;
		if (msg.role !== "user") {
			for (let i = msgIndex - 1; i >= 0; i--) {
				if (chat.messages[i].role === "user") {
					userMsgIndex = i;
					break;
				}
			}
		}

		if (userMsgIndex === -1 || chat.messages[userMsgIndex].role !== "user")
			return;

		const targetUserMsg = chat.messages[userMsgIndex];
		const newMessages = chat.messages.slice(0, userMsgIndex);

		setChats((prev) =>
			prev.map((c) =>
				c.id === activeChatId ? { ...c, messages: newMessages } : c,
			),
		);

		await sendUserMessage(targetUserMsg.content, []);
	};

	return {
		chats,
		projects,
		activeChatId,
		setActiveChatId,
		activeChat,
		createNewChat,
		deleteChat,
		togglePinChat,
		toggleArchiveChat,
		updateChatProject,
		createProject,
		deleteProject,
		deleteAllUnprotectedChats,
		sendUserMessage,
		deleteMessage,
		retryMessage,
		isLoading,
		selectedModel,
		setSelectedModel,
	};
};

import { useState, useRef, useEffect, useMemo } from "react";
import {
	MessageSquarePlus,
	MessageSquare,
	Trash2,
	X,
	Search,
	Pin,
	Archive,
	Folder,
	MoreVertical,
	MoreHorizontal,
	Share2,
	Info,
	ChevronRight,
	FolderPlus,
	ArrowLeft,
} from "lucide-react";

const useClickOutside = (ref, handler) => {
	useEffect(() => {
		const listener = (event) => {
			if (!ref.current || ref.current.contains(event.target)) return;
			handler(event);
		};
		document.addEventListener("mousedown", listener);
		return () => document.removeEventListener("mousedown", listener);
	}, [ref, handler]);
};

const TabButton = ({ icon: Icon, label, active, onClick }) => (
	<button
		onClick={onClick}
		className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[14px] font-medium transition-colors ${
			active
				? "bg-blue-600/20 text-blue-300"
				: "text-gray-400 hover:text-gray-200 hover:bg-gray-800"
		}`}
	>
		<Icon size={16} />
		{label}
	</button>
);

const Sidebar = ({
	chats,
	projects,
	activeChatId,
	onSelectChat,
	onCreateChat,
	onDeleteChat,
	onTogglePin,
	onToggleArchive,
	onUpdateProject,
	onCreateProject,
	onDeleteProject,
	onDeleteAllUnprotectedChats,
	onClose,
}) => {
	const [activeTab, setActiveTab] = useState("home");
	const [searchQuery, setSearchQuery] = useState("");
	const [openDropdownId, setOpenDropdownId] = useState(null);
	const [selectedProjectId, setSelectedProjectId] = useState(null);
	const [showSettingsMenu, setShowSettingsMenu] = useState(false);

	// Modal States
	const [showProjectModal, setShowProjectModal] = useState(false);
	const [chatForProject, setChatForProject] = useState(null);
	const [newProjectName, setNewProjectName] = useState("");

	const dropdownRef = useRef(null);
	const settingsMenuRef = useRef(null);

	useClickOutside(dropdownRef, () => setOpenDropdownId(null));
	useClickOutside(settingsMenuRef, () => setShowSettingsMenu(false));

	// Filter and sort chats
	const filteredChats = useMemo(() => {
		let result = chats;

		// 1. Filter by Tab
		if (activeTab === "home") {
			result = result.filter((c) => !c.isArchived);
		} else if (activeTab === "archives") {
			result = result.filter((c) => c.isArchived);
		} else if (activeTab === "projects" && selectedProjectId) {
			result = result.filter((c) => c.projectId === selectedProjectId);
		}

		if (searchQuery.trim()) {
			const q = searchQuery.toLowerCase();
			result = result.filter((c) =>
				(c.title || "New Chat").toLowerCase().includes(q),
			);
		}

		return result.sort((a, b) => {
			if (a.isPinned && !b.isPinned) return -1;
			if (!a.isPinned && b.isPinned) return 1;
			return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
		});
	}, [chats, activeTab, searchQuery, selectedProjectId]);

	const handleShare = async (chat) => {
		const textToShare = chat.messages
			.map((m) => `${m.role === "user" ? "Anda" : "AI"}: ${m.content}`)
			.join("\n\n");
		if (navigator.share) {
			try {
				await navigator.share({
					title: chat.title || "Blue Flame Chat",
					text: textToShare,
				});
			} catch (err) {
				console.error("Share error:", err);
			}
		} else {
			navigator.clipboard.writeText(textToShare);
			alert("Seluruh riwayat chat disalin ke clipboard!");
		}
		setOpenDropdownId(null);
	};

	const openProjectSelector = (chatId) => {
		setChatForProject(chatId);
		setShowProjectModal(true);
		setOpenDropdownId(null);
	};

	const handleCreateProject = (e) => {
		e.preventDefault();
		if (!newProjectName.trim()) return;
		const proj = onCreateProject(newProjectName.trim());
		if (chatForProject) {
			onUpdateProject(chatForProject, proj.id);
		}
		setNewProjectName("");
		setShowProjectModal(false);
		setChatForProject(null);
	};

	return (
		<div className="w-72 md:w-64 bg-gray-950 border-r border-gray-800 flex flex-col h-full shadow-2xl md:shadow-none relative">
			{}
			<div className="px-4 pt-4 pb-2 flex items-center gap-2 shrink-0">
				<button
					onClick={onCreateChat}
					className="flex-1 flex items-center gap-3 px-3 py-2.5 rounded-xl text-[14px] font-medium transition-colors text-gray-300 hover:text-white hover:bg-gray-800 border border-gray-800/50 hover:border-gray-700 shadow-sm"
				>
					<MessageSquarePlus size={16} className="text-blue-400" />
					New Chat
				</button>
				<button
					onClick={onClose}
					className="md:hidden p-2 text-gray-400 hover:text-gray-200 hover:bg-gray-800 rounded-xl transition-colors shrink-0"
				>
					<X size={20} />
				</button>
			</div>

			{}
			<div className="px-4 pb-3 shrink-0">
				<div className="relative">
					<Search
						size={16}
						className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
					/>
					<input
						type="text"
						placeholder="Search chat..."
						value={searchQuery}
						onChange={(e) => setSearchQuery(e.target.value)}
						className="w-full bg-gray-900 border border-gray-800 text-gray-200 text-sm rounded-xl pl-9 pr-8 py-2 outline-none focus:border-blue-500/50 transition-colors placeholder:text-gray-600"
					/>
					{searchQuery && (
						<button
							onClick={() => setSearchQuery("")}
							className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
						>
							<X size={14} />
						</button>
					)}
				</div>
			</div>

			{}
			<div className="px-3 pb-3 border-b border-gray-800 flex flex-col gap-1 shrink-0">
				<TabButton
					icon={MessageSquare}
					label="Utama"
					active={activeTab === "home"}
					onClick={() => {
						setActiveTab("home");
						setSelectedProjectId(null);
					}}
				/>
				<TabButton
					icon={Folder}
					label="Projects"
					active={activeTab === "projects"}
					onClick={() => setActiveTab("projects")}
				/>
				<TabButton
					icon={Archive}
					label="Arsip"
					active={activeTab === "archives"}
					onClick={() => {
						setActiveTab("archives");
						setSelectedProjectId(null);
					}}
				/>
				<TabButton
					icon={Info}
					label="About"
					active={activeTab === "about"}
					onClick={() => setActiveTab("about")}
				/>

				<div className="relative mt-1" ref={settingsMenuRef}>
					<TabButton
						icon={MoreHorizontal}
						label="Lebih banyak"
						active={showSettingsMenu}
						onClick={() => setShowSettingsMenu(!showSettingsMenu)}
					/>

					{showSettingsMenu && (
						<div className="absolute left-0 top-full mt-1 w-full bg-gray-800 border border-gray-700 rounded-xl shadow-2xl z-50 py-1.5 flex flex-col text-sm">
							<button
								onClick={() => {
									setShowSettingsMenu(false);
									if (
										window.confirm(
											"Yakin ingin menghapus semua chat (kecuali yang di-Pin, di-Arsip, atau masuk Project)? Tindakan ini tidak dapat dibatalkan!",
										)
									) {
										onDeleteAllUnprotectedChats();
									}
								}}
								className="flex items-center gap-3 px-3 py-2.5 text-red-400 hover:bg-red-500/10 w-full text-left transition-colors"
							>
								<Trash2 size={16} /> Hapus Semua Chat
							</button>
						</div>
					)}
				</div>
			</div>

			{}
			<div className="flex-1 overflow-y-auto p-3 space-y-1.5 custom-scrollbar">
				{activeTab === "about" ? (
					<div className="flex flex-col items-center justify-center h-full text-center p-4">
						<div className="w-16 h-16 bg-blue-600/20 text-blue-400 rounded-full flex items-center justify-center mb-4">
							<Info size={32} />
						</div>
						<h3 className="text-gray-200 font-semibold mb-2">
							Blue Flame Chat
						</h3>
						<p className="text-gray-400 text-sm mb-4">
							Aplikasi AI asisten berbasis Neosantara API. Dibuat dengan penuh
							cinta dan dirancang untuk pengalaman UI/UX yang modern.
						</p>
						<p className="text-gray-500 text-xs">Version 1.0.0</p>
					</div>
				) : activeTab === "projects" && !selectedProjectId ? (
					<div className="space-y-2">
						<button
							onClick={() => setShowProjectModal(true)}
							className="w-full flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300 p-3 bg-blue-900/10 hover:bg-blue-900/20 rounded-xl transition-colors border border-blue-900/30 border-dashed"
						>
							<FolderPlus size={16} />
							Buat Project Baru
						</button>
						{projects.length === 0 ? (
							<div className="text-center text-gray-500 text-sm py-6">
								Belum ada project
							</div>
						) : (
							projects.map((proj) => (
								<div
									key={proj.id}
									className="group flex items-center justify-between p-3 rounded-xl bg-gray-900 hover:bg-gray-800 border border-gray-800 cursor-pointer transition-colors"
									onClick={() => setSelectedProjectId(proj.id)}
								>
									<div className="flex items-center gap-3">
										<Folder size={16} className="text-blue-400" />
										<span className="text-sm font-medium text-gray-300">
											{proj.name}
										</span>
									</div>
									<div className="flex items-center gap-2">
										<button
											onClick={(e) => {
												e.stopPropagation();
												onDeleteProject(proj.id);
											}}
											className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-400 text-gray-500 transition-opacity"
										>
											<Trash2 size={14} />
										</button>
										<ChevronRight size={16} className="text-gray-600" />
									</div>
								</div>
							))
						)}
					</div>
				) : (
					<>
						{activeTab === "projects" && selectedProjectId && (
							<button
								onClick={() => setSelectedProjectId(null)}
								className="w-full flex items-center gap-2 text-sm text-gray-400 hover:text-gray-200 p-2 mb-2 transition-colors"
							>
								<ArrowLeft size={16} />
								Kembali ke Projects
							</button>
						)}

						{filteredChats.length === 0 ? (
							<div className="text-center text-gray-500 text-sm py-6">
								{searchQuery ? "Tidak ditemukan" : "Tidak ada chat"}
							</div>
						) : (
							filteredChats.map((chat) => (
								<div
									key={chat.id}
									onClick={() => onSelectChat(chat.id)}
									className={`group relative flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all ${
										activeChatId === chat.id
											? "bg-blue-600/20 border border-blue-500/30 text-blue-100"
											: "hover:bg-gray-800/50 text-gray-400 hover:text-gray-200 border border-transparent"
									}`}
								>
									<div className="flex items-center gap-3 overflow-hidden flex-1 pr-6">
										{chat.isPinned ? (
											<Pin size={14} className="shrink-0 text-blue-400" />
										) : chat.isArchived ? (
											<Archive size={14} className="shrink-0 opacity-70" />
										) : (
											<MessageSquare
												size={14}
												className="shrink-0 opacity-70"
											/>
										)}
										<span className="truncate text-[14px] font-medium">
											{chat.title || "New Chat"}
										</span>
									</div>

									{}
									<div
										className="absolute right-2"
										ref={openDropdownId === chat.id ? dropdownRef : null}
									>
										<button
											onClick={(e) => {
												e.stopPropagation();
												setOpenDropdownId(
													openDropdownId === chat.id ? null : chat.id,
												);
											}}
											className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-gray-700 text-gray-500 hover:text-gray-300 rounded-lg transition-all"
										>
											<MoreVertical size={16} />
										</button>

										{openDropdownId === chat.id && (
											<div className="absolute right-0 top-full mt-1 w-48 bg-gray-800 border border-gray-700 rounded-xl shadow-2xl z-50 py-1.5 flex flex-col text-sm">
												<button
													onClick={(e) => {
														e.stopPropagation();
														onTogglePin(chat.id);
														setOpenDropdownId(null);
													}}
													className="flex items-center gap-2 px-3 py-2 text-gray-300 hover:bg-gray-700 w-full text-left"
												>
													<Pin size={14} />{" "}
													{chat.isPinned ? "Unpin Chat" : "Pin Chat"}
												</button>
												<button
													onClick={(e) => {
														e.stopPropagation();
														openProjectSelector(chat.id);
													}}
													className="flex items-center gap-2 px-3 py-2 text-gray-300 hover:bg-gray-700 w-full text-left"
												>
													<Folder size={14} /> Masukkan ke Project
												</button>
												<button
													onClick={(e) => {
														e.stopPropagation();
														handleShare(chat);
													}}
													className="flex items-center gap-2 px-3 py-2 text-gray-300 hover:bg-gray-700 w-full text-left"
												>
													<Share2 size={14} /> Bagikan Chat
												</button>
												<button
													onClick={(e) => {
														e.stopPropagation();
														onToggleArchive(chat.id);
														setOpenDropdownId(null);
													}}
													className="flex items-center gap-2 px-3 py-2 text-gray-300 hover:bg-gray-700 w-full text-left"
												>
													<Archive size={14} />{" "}
													{chat.isArchived
														? "Keluarkan Arsip"
														: "Arsipkan Chat"}
												</button>
												<div className="h-px bg-gray-700 my-1 mx-2" />
												<button
													onClick={(e) => {
														e.stopPropagation();
														onDeleteChat(chat.id);
														setOpenDropdownId(null);
													}}
													className="flex items-center gap-2 px-3 py-2 text-red-400 hover:bg-red-500/20 w-full text-left"
												>
													<Trash2 size={14} /> Hapus Chat
												</button>
											</div>
										)}
									</div>
								</div>
							))
						)}
					</>
				)}
			</div>

			{}
			{showProjectModal && (
				<div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
					<div
						className="bg-gray-900 border border-gray-800 rounded-2xl p-6 w-full max-w-sm shadow-2xl"
						onClick={(e) => e.stopPropagation()}
					>
						<h3 className="text-lg font-semibold text-gray-200 mb-4">
							{chatForProject ? "Pilih Project" : "Buat Project Baru"}
						</h3>

						{chatForProject && projects.length > 0 && (
							<div className="mb-6 space-y-2 max-h-48 overflow-y-auto custom-scrollbar">
								<button
									onClick={() => {
										onUpdateProject(chatForProject, null);
										setShowProjectModal(false);
										setChatForProject(null);
									}}
									className="w-full text-left p-3 rounded-xl bg-gray-800 hover:bg-gray-700 text-sm text-gray-300 transition-colors"
								>
									Tanpa Project
								</button>
								{projects.map((p) => (
									<button
										key={p.id}
										onClick={() => {
											onUpdateProject(chatForProject, p.id);
											setShowProjectModal(false);
											setChatForProject(null);
										}}
										className="w-full flex items-center gap-2 text-left p-3 rounded-xl bg-gray-800 hover:bg-gray-700 text-sm text-gray-300 transition-colors"
									>
										<Folder size={16} className="text-blue-400" />
										{p.name}
									</button>
								))}
								<div className="h-px bg-gray-800 my-2" />
							</div>
						)}

						<form onSubmit={handleCreateProject} className="space-y-4">
							<div>
								<label className="block text-xs font-medium text-gray-400 mb-1">
									{chatForProject ? "Atau Buat Project Baru" : "Nama Project"}
								</label>
								<input
									type="text"
									autoFocus
									value={newProjectName}
									onChange={(e) => setNewProjectName(e.target.value)}
									placeholder="Nama project..."
									className="w-full bg-gray-950 border border-gray-700 text-gray-200 text-sm rounded-xl px-3 py-2.5 outline-none focus:border-blue-500 transition-colors"
								/>
							</div>
							<div className="flex gap-2">
								<button
									type="button"
									onClick={() => {
										setShowProjectModal(false);
										setChatForProject(null);
										setNewProjectName("");
									}}
									className="flex-1 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-xl text-sm font-medium transition-colors"
								>
									Batal
								</button>
								<button
									type="submit"
									disabled={!newProjectName.trim()}
									className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:bg-gray-800 disabled:text-gray-500 text-white rounded-xl text-sm font-medium transition-colors"
								>
									Simpan
								</button>
							</div>
						</form>
					</div>
				</div>
			)}
		</div>
	);
};

export default Sidebar;

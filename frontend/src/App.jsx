import { useState } from "react";
import Sidebar from "./components/Sidebar";
import ChatInterface from "./components/Chat/ChatInterface";
import { useChat } from "./hooks/useChat";

function App() {
	const {
		chats,
		projects,
		activeChatId,
		setActiveChatId,
		activeChat,
		createNewChat,
		deleteChat,
		sendUserMessage,
		deleteMessage,
		retryMessage,
		togglePinChat,
		toggleArchiveChat,
		updateChatProject,
		createProject,
		deleteProject,
		deleteAllUnprotectedChats,
		isLoading,
		selectedModel,
		setSelectedModel,
	} = useChat();

	const [isSidebarOpen, setIsSidebarOpen] = useState(false);

	const toggleSidebar = () => {
		setIsSidebarOpen(!isSidebarOpen);
	};

	const closeSidebar = () => {
		setIsSidebarOpen(false);
	};

	return (
		<div className="flex h-screen bg-gray-900 overflow-hidden font-sans text-gray-100 selection:bg-blue-500/30 selection:text-blue-200">
			{}
			{isSidebarOpen && (
				<div
					className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
					onClick={closeSidebar}
				/>
			)}

			{}
			<div
				className={`fixed md:relative z-50 h-full transform transition-transform duration-300 ease-in-out ${isSidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}`}
			>
				<Sidebar
					chats={chats}
					projects={projects}
					activeChatId={activeChatId}
					onSelectChat={(id) => {
						setActiveChatId(id);
						if (window.innerWidth < 768) closeSidebar();
					}}
					onCreateChat={() => {
						createNewChat();
						if (window.innerWidth < 768) closeSidebar();
					}}
					onDeleteChat={deleteChat}
					onTogglePin={togglePinChat}
					onToggleArchive={toggleArchiveChat}
					onUpdateProject={updateChatProject}
					onCreateProject={createProject}
					onDeleteProject={deleteProject}
					onDeleteAllUnprotectedChats={deleteAllUnprotectedChats}
					onClose={closeSidebar}
				/>
			</div>

			{}
			<ChatInterface
				activeChat={activeChat}
				onSendMessage={sendUserMessage}
				onDeleteMessage={deleteMessage}
				onRetryMessage={retryMessage}
				isLoading={isLoading}
				selectedModel={selectedModel}
				onSelectModel={setSelectedModel}
				onToggleSidebar={toggleSidebar}
			/>
		</div>
	);
}

export default App;

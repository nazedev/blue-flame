import { useState, useEffect, useRef } from "react";
import MessageBubble from "./MessageBubble";
import MessageInput from "./MessageInput";
import ModelSelector from "../ModelSelector";
import { Sparkles, Menu } from "lucide-react";

const ChatInterface = ({
	activeChat,
	onSendMessage,
	onDeleteMessage,
	onRetryMessage,
	isLoading,
	selectedModel,
	onSelectModel,
	onToggleSidebar,
}) => {
	const messagesEndRef = useRef(null);
	const scrollContainerRef = useRef(null);
	const [isAutoScroll, setIsAutoScroll] = useState(true);

	const messagesLength = activeChat?.messages?.length || 0;
	const prevLengthRef = useRef(messagesLength);

	const handleScroll = () => {
		if (scrollContainerRef.current) {
			const { scrollTop, scrollHeight, clientHeight } =
				scrollContainerRef.current;

			const isAtBottom = scrollHeight - scrollTop - clientHeight < 100;
			setIsAutoScroll(isAtBottom);
		}
	};

	useEffect(() => {
		if (messagesLength > prevLengthRef.current) {
			setIsAutoScroll(true);
			setTimeout(() => {
				messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
			}, 50);
		} else if (isAutoScroll) {
			messagesEndRef.current?.scrollIntoView({ behavior: "auto" });
		}
		prevLengthRef.current = messagesLength;
	}, [activeChat?.messages, messagesLength, isAutoScroll]);

	return (
		<div className="flex-1 flex flex-col bg-gray-900 h-full relative overflow-hidden">
			{}
			<div className="h-14 border-b border-gray-800 flex items-center justify-between px-4 sm:px-6 bg-gray-900/80 backdrop-blur-md sticky top-0 z-10 shrink-0">
				<div className="flex items-center gap-3 overflow-hidden">
					<button
						onClick={onToggleSidebar}
						className="md:hidden p-2 text-gray-400 hover:text-gray-200 hover:bg-gray-800 rounded-lg transition-colors shrink-0"
					>
						<Menu size={22} />
					</button>
					<h1 className="text-gray-200 font-medium truncate">
						{activeChat?.title || "New Chat"}
					</h1>
				</div>
				<ModelSelector
					selectedModel={selectedModel}
					onSelectModel={onSelectModel}
				/>
			</div>

			{}
			<div
				ref={scrollContainerRef}
				onScroll={handleScroll}
				className="flex-1 overflow-y-auto p-4 sm:p-6 scroll-smooth custom-scrollbar"
			>
				<div className="max-w-4xl mx-auto flex flex-col">
					{!activeChat || activeChat.messages.length === 0 ? (
						<div className="flex flex-col items-center justify-center h-full text-center py-20 px-4">
							<div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center shadow-xl shadow-blue-900/20 mb-6 transform rotate-3">
								<Sparkles size={32} className="text-white" />
							</div>
							<h2 className="text-2xl font-semibold text-gray-100 mb-2">
								How can I help you today?
							</h2>
							<p className="text-gray-400 text-sm max-w-sm">
								Ask me anything, or attach a document/image for analysis.
							</p>
						</div>
					) : (
						activeChat.messages.map((message, index) => {
							const isGenerating =
								isLoading && index === activeChat.messages.length - 1;
							return (
								<MessageBubble
									key={message.id}
									message={message}
									onDelete={() => onDeleteMessage(message.id)}
									onRetry={() => onRetryMessage(message.id)}
									isGenerating={isGenerating}
								/>
							);
						})
					)}
					<div ref={messagesEndRef} className="h-4 shrink-0" />
				</div>
			</div>

			{}
			<div className="shrink-0 pb-0 pt-2">
				<MessageInput
					onSendMessage={onSendMessage}
					isLoading={isLoading}
					onGenerateImageRequest={() => onSelectModel("imagen-4.0-fast")}
					onAskAiRequest={() => onSelectModel("gemini-2.5-flash")}
					selectedModel={selectedModel}
					activeChatId={activeChat?.id}
				/>
			</div>
		</div>
	);
};

export default ChatInterface;

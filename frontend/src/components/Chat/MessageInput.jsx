import { useState, useRef, useEffect } from "react";
import {
	Send,
	Paperclip,
	X,
	Plus,
	Image as ImageIcon,
	MessageSquare,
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

const MessageInput = ({
	onSendMessage,
	isLoading,
	onGenerateImageRequest,
	onAskAiRequest,
	selectedModel,
	activeChatId,
}) => {
	const [prompt, setPrompt] = useState("");
	const [files, setFiles] = useState([]);
	const [showAddMenu, setShowAddMenu] = useState(false);

	const fileInputRef = useRef(null);
	const textareaRef = useRef(null);
	const addMenuRef = useRef(null);

	const isImageMode = selectedModel === "imagen-4.0-fast";

	useClickOutside(addMenuRef, () => setShowAddMenu(false));

	useEffect(() => {
		if (textareaRef.current) {
			if (!prompt) {
				textareaRef.current.style.height = "40px";
			} else {
				textareaRef.current.style.height = "40px";
				const scrollHeight = textareaRef.current.scrollHeight;
				textareaRef.current.style.height = `${Math.min(scrollHeight, 200)}px`;
			}
		}
	}, [prompt]);

	useEffect(() => {
		if (textareaRef.current) {
			textareaRef.current.focus({ preventScroll: true });
		}
	}, [activeChatId]);

	const handleSend = () => {
		if (!prompt.trim() && files.length === 0) return;
		onSendMessage(prompt, files);
		setPrompt("");
		setFiles([]);
		if (fileInputRef.current) fileInputRef.current.value = "";
		if (textareaRef.current) {
			textareaRef.current.style.height = "40px";
		}
	};

	const handleKeyDown = (e) => {
		if (e.key === "Enter" && !e.shiftKey) {
			e.preventDefault();
			handleSend();
		}
	};

	const handleGenerateImage = () => {
		if (onGenerateImageRequest) onGenerateImageRequest();
		setShowAddMenu(false);
		setTimeout(() => textareaRef.current?.focus(), 100);
	};

	const handleAskAi = () => {
		if (onAskAiRequest) onAskAiRequest();
		setShowAddMenu(false);
		setTimeout(() => textareaRef.current?.focus(), 100);
	};

	return (
		<div className="relative bg-gray-900 border-t border-gray-800 px-4 pt-3 pb-2">
			<div className="max-w-4xl mx-auto relative">
				{}
				{isImageMode && (
					<div className="absolute -top-10 left-0 flex items-center gap-1.5 text-blue-400 bg-blue-500/10 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-blue-500/20 shadow-sm backdrop-blur-sm z-10">
						<ImageIcon size={14} /> Mode Create Gambar
					</div>
				)}

				{}
				{files.length > 0 && (
					<div className="mb-3 flex flex-wrap gap-2 relative z-20">
						{files.map((fileObj, idx) => (
							<div
								key={idx}
								className="flex items-center gap-2 bg-gray-800/80 px-3 py-1.5 rounded-xl border border-gray-700"
							>
								<Paperclip size={14} className="text-blue-400" />
								<span className="text-xs text-gray-200 truncate max-w-[150px]">
									{fileObj.name}
								</span>
								<button
									onClick={() => {
										setFiles(files.filter((_, i) => i !== idx));
										if (files.length === 1 && fileInputRef.current) {
											fileInputRef.current.value = "";
										}
									}}
									className="p-0.5 hover:bg-gray-700 rounded-md text-gray-400 hover:text-white transition-colors"
								>
									<X size={14} />
								</button>
							</div>
						))}
					</div>
				)}

				<div
					className={`flex items-end gap-3 bg-gray-800 rounded-2xl p-2 transition-all shadow-sm relative z-20 ${
						isImageMode
							? "border border-blue-500/50 ring-1 ring-blue-500/20"
							: "border border-gray-700 focus-within:border-gray-500 focus-within:ring-1 focus-within:ring-gray-500"
					}`}
				>
					{}
					<div className="relative" ref={addMenuRef}>
						<button
							onClick={() => setShowAddMenu(!showAddMenu)}
							className="p-2.5 text-gray-400 hover:text-white hover:bg-gray-700 rounded-xl transition-colors shrink-0 flex items-center justify-center"
							disabled={isLoading}
							title="Add attachment or action"
						>
							<Plus
								size={20}
								className={`transition-transform duration-200 ${showAddMenu ? "rotate-45" : ""}`}
							/>
						</button>

						{}
						{showAddMenu && (
							<div className="absolute bottom-full left-0 mb-2 w-48 bg-gray-800 border border-gray-700 rounded-xl shadow-2xl z-50 py-1.5 flex flex-col text-sm">
								<button
									onClick={() => {
										fileInputRef.current?.click();
										setShowAddMenu(false);
									}}
									className="flex items-center gap-3 px-4 py-2.5 text-gray-300 hover:bg-gray-700 w-full text-left transition-colors"
								>
									<Paperclip size={16} className="text-blue-400" /> Upload File
								</button>
								<div className="h-px bg-gray-700 my-1 mx-2" />
								<button
									onClick={handleAskAi}
									className="flex items-center gap-3 px-4 py-2.5 text-gray-300 hover:bg-gray-700 w-full text-left transition-colors"
								>
									<MessageSquare size={16} className="text-green-400" /> Ask
									Anything
								</button>
								<button
									onClick={handleGenerateImage}
									className="flex items-center gap-3 px-4 py-2.5 text-gray-300 hover:bg-gray-700 w-full text-left transition-colors"
								>
									<ImageIcon size={16} className="text-purple-400" /> Generate
									Gambar
								</button>
							</div>
						)}
					</div>

					<input
						type="file"
						ref={fileInputRef}
						className="hidden"
						multiple
						onChange={(e) => {
							if (e.target.files) {
								setFiles((prev) => [...prev, ...Array.from(e.target.files)]);
							}
						}}
					/>

					{}
					<textarea
						ref={textareaRef}
						value={prompt}
						onChange={(e) => setPrompt(e.target.value)}
						onKeyDown={handleKeyDown}
						placeholder={
							isLoading
								? "AI is thinking..."
								: isImageMode
									? "Deskripsikan gambar yang ingin Anda buat..."
									: "Ask AI anything..."
						}
						className="flex-1 max-h-[200px] min-h-[40px] bg-transparent text-gray-100 placeholder-gray-500 resize-none outline-none py-2 px-2 text-[15px] leading-relaxed"
						disabled={isLoading}
						rows={1}
					/>

					{}
					<button
						onClick={handleSend}
						disabled={(!prompt.trim() && files.length === 0) || isLoading}
						className={`p-2.5 rounded-xl shrink-0 transition-all flex items-center justify-center ${
							(!prompt.trim() && files.length === 0) || isLoading
								? "bg-gray-800 text-gray-600"
								: "bg-white text-gray-900 hover:bg-gray-200 shadow-md"
						}`}
					>
						{isLoading ? (
							<div className="w-5 h-5 border-2 border-gray-600 border-t-gray-400 rounded-full animate-spin" />
						) : (
							<Send
								size={20}
								className={
									!prompt.trim() && files.length === 0
										? ""
										: "translate-x-[1px]"
								}
							/>
						)}
					</button>
				</div>

				<div className="text-center mt-1.5 mb-0.5">
					<p className="text-[11px] text-gray-500 font-medium">
						Made by Naze with ❤️
					</p>
				</div>
			</div>
		</div>
	);
};
export default MessageInput;

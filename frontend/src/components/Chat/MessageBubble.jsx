import { useState, Suspense, lazy } from "react";
import { FileText, Share2, RotateCw, Trash2, Copy, Check } from "lucide-react";

const MarkdownBlock = lazy(() => import("./MarkdownBlock"));

const CopyButton = ({ text, label = "Copy", className = "" }) => {
	const [copied, setCopied] = useState(false);

	const handleCopy = () => {
		navigator.clipboard.writeText(text);
		setCopied(true);
		setTimeout(() => setCopied(false), 2000);
	};

	return (
		<button
			onClick={handleCopy}
			className={`flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-200 transition-colors ${className}`}
			title={label}
		>
			{copied ? (
				<Check size={14} className="text-green-400" />
			) : (
				<Copy size={14} />
			)}
			<span className="hidden sm:inline">{copied ? "Disalin!" : label}</span>
		</button>
	);
};

const ActionButton = ({ icon: Icon, label, onClick, className = "" }) => (
	<button
		onClick={onClick}
		className={`flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-200 transition-colors ${className}`}
		title={label}
	>
		<Icon size={14} />
		<span className="hidden sm:inline">{label}</span>
	</button>
);

const MessageBubble = ({ message, onDelete, onRetry, isGenerating }) => {
	const isUser = message.role === "user";
	const isError = message.role === "error";

	const handleShare = async () => {
		if (navigator.share) {
			try {
				await navigator.share({
					title: "Pesan AI",
					text: message.content,
				});
			} catch (err) {
				console.log("Share error:", err);
			}
		} else {
			navigator.clipboard.writeText(message.content);
			alert(
				"Pesan disalin ke clipboard karena browser tidak mendukung Web Share API.",
			);
		}
	};

	return (
		<div className="flex w-full mb-6 group/message">
			<div className="flex flex-col items-start min-w-0 flex-1 w-full overflow-hidden">
				{}
				<div
					className={`text-[13px] font-semibold mb-1.5 px-1 ${isUser ? "text-gray-400" : isError ? "text-red-400" : "text-blue-400"}`}
				>
					{isUser ? "Anda" : isError ? "Sistem" : "AI"}
				</div>

				{}
				{message.fileNames && message.fileNames.length > 0 ? (
					<div className="flex flex-wrap gap-2 mb-2 w-full">
						{message.fileNames.map((name, idx) => (
							<div
								key={idx}
								className="flex items-center gap-2 bg-gray-800/80 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-gray-300 max-w-full"
							>
								<FileText size={14} className="text-blue-400 shrink-0" />
								<span className="truncate max-w-[200px] sm:max-w-xs">
									{name}
								</span>
							</div>
						))}
					</div>
				) : message.fileName ? (
					<div className="flex items-center gap-2 mb-2 bg-gray-800/80 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-300 w-full md:w-auto">
						<FileText size={16} className="text-blue-400 shrink-0" />
						<span className="truncate">{message.fileName}</span>
					</div>
				) : null}

				{}
				{message.content && (
					<div
						className={`prose prose-invert max-w-none w-full text-[14px] sm:text-[15px] leading-relaxed rounded-2xl px-4 py-3 sm:px-5 sm:py-3.5 shadow-sm break-words ${
							isUser
								? "bg-gray-800/80 text-gray-100 border border-gray-700/50"
								: isError
									? "bg-red-950/30 text-red-200 border border-red-900/50"
									: "bg-gray-900/50 text-gray-200 border border-gray-800/80"
						}`}
					>
						{isUser || isError ? (
							<p className="whitespace-pre-wrap">{message.content}</p>
						) : (
							<Suspense
								fallback={
									<div className="animate-pulse text-gray-400">
										Loading response...
									</div>
								}
							>
								<MarkdownBlock
									content={message.content}
									isGenerating={isGenerating}
								/>
							</Suspense>
						)}
					</div>
				)}

				{!isGenerating && (
					<div className="flex items-center flex-wrap gap-3 mt-1.5 px-1 opacity-100 sm:opacity-0 sm:group-hover/message:opacity-100 transition-opacity focus-within:opacity-100">
						<span className="text-[11px] sm:text-xs text-gray-500 font-medium">
							{new Date(message.timestamp).toLocaleTimeString([], {
								hour: "2-digit",
								minute: "2-digit",
							})}
						</span>

						{message.content && (
							<>
								<CopyButton text={message.content} label="Salin" />
								<ActionButton
									icon={Share2}
									label="Bagikan"
									onClick={handleShare}
								/>
							</>
						)}
						<ActionButton icon={RotateCw} label="Ulangi" onClick={onRetry} />
						<ActionButton
							icon={Trash2}
							label="Hapus"
							onClick={onDelete}
							className="hover:!text-red-400"
						/>
					</div>
				)}
			</div>
		</div>
	);
};

export default MessageBubble;

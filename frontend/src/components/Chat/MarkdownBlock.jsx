import { useState, useRef } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import { Copy, Check, Download } from "lucide-react";
import MermaidRenderer from "./MermaidRenderer";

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

const TableWrapper = ({ children }) => {
	const tableRef = useRef(null);
	const [copied, setCopied] = useState(false);

	const handleCopy = () => {
		if (tableRef.current) {
			const text = tableRef.current.innerText;
			navigator.clipboard.writeText(text);
			setCopied(true);
			setTimeout(() => setCopied(false), 2000);
		}
	};

	return (
		<div className="relative group my-4 pt-4">
			<div className="absolute top-0 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-10 bg-gray-800 rounded-md border border-gray-700 shadow-lg">
				<button
					onClick={handleCopy}
					className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-200 px-2 py-1.5"
				>
					{copied ? (
						<Check size={14} className="text-green-400" />
					) : (
						<Copy size={14} />
					)}
					<span>{copied ? "Disalin!" : "Salin Tabel"}</span>
				</button>
			</div>
			<div
				className="overflow-x-auto border border-gray-700 rounded-xl"
				ref={tableRef}
			>
				<table className="min-w-full divide-y divide-gray-700 m-0">
					{children}
				</table>
			</div>
		</div>
	);
};

const MarkdownBlock = ({ content, isGenerating }) => {
	return (
		<ReactMarkdown
			remarkPlugins={[remarkGfm]}
			rehypePlugins={[rehypeRaw]}
			components={{
				code({ inline, className, children, ...props }) {
					const match = /language-(\w+)/.exec(className || "");
					const codeText = String(children).replace(/\n$/, "");

					// Render Mermaid diagrams
					if (!inline && match && match[1] === "mermaid") {
						return <MermaidRenderer code={codeText} />;
					}

					return !inline && match ? (
						<div className="max-w-full overflow-x-auto rounded-lg !mt-3 !mb-3 !bg-gray-950 border border-gray-800 relative group">
							{!isGenerating && (
								<div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
									<CopyButton
										text={codeText}
										label="Salin Kode"
										className="bg-gray-800 rounded-md border border-gray-700 px-2 py-1.5 shadow-lg"
									/>
								</div>
							)}
							<SyntaxHighlighter
								style={vscDarkPlus}
								language={match[1]}
								PreTag="div"
								customStyle={{
									margin: 0,
									background: "transparent",
									padding: "1.5rem 1rem",
								}}
								{...props}
							>
								{codeText}
							</SyntaxHighlighter>
						</div>
					) : (
						<code
							className="bg-gray-800 text-blue-300 px-1.5 py-0.5 rounded text-[13px] break-all"
							{...props}
						>
							{children}
						</code>
					);
				},
				table({ children, ...props }) {
					return <TableWrapper {...props}>{children}</TableWrapper>;
				},
				thead({ children, ...props }) {
					return (
						<thead className="bg-gray-800/50" {...props}>
							{children}
						</thead>
					);
				},
				th({ children, ...props }) {
					return (
						<th
							className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider border-b border-gray-700"
							{...props}
						>
							{children}
						</th>
					);
				},
				td({ children, ...props }) {
					return (
						<td
							className="px-4 py-3 text-sm text-gray-300 border-b border-gray-800/50"
							{...props}
						>
							{children}
						</td>
					);
				},
				img({ src, alt, ...props }) {
					return (
						<div className="relative group/image inline-block max-w-full my-4">
							<img
								src={src}
								alt={alt}
								className="max-w-full h-auto rounded-xl border border-gray-800"
								loading="lazy"
								{...props}
							/>
							<a
								href={src}
								download={`ai-image-${Date.now()}.png`}
								className="absolute top-2 right-2 opacity-0 group-hover/image:opacity-100 bg-gray-900/80 hover:bg-gray-800 text-white p-2 rounded-lg backdrop-blur-sm transition-all shadow-xl border border-gray-700"
								title="Unduh Gambar"
							>
								<Download size={16} />
							</a>
						</div>
					);
				},
				a({ href, children, ...props }) {
					return (
						<a
							href={href}
							target="_blank"
							rel="noopener noreferrer"
							className="text-blue-400 hover:text-blue-300 underline underline-offset-2"
							{...props}
						>
							{children}
						</a>
					);
				},
			}}
		>
			{content}
		</ReactMarkdown>
	);
};

export default MarkdownBlock;

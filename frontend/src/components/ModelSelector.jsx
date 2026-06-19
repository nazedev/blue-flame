import { useState, useRef, useEffect } from "react";
import { ChevronDown, Cpu } from "lucide-react";

const MODELS = [
	{ id: "garda-core", name: "Garda Core", provider: "Neosantara" },
	{
		id: "archipelago-core-70b",
		name: "Archipelago Core 70b",
		provider: "Neosantara",
	},
	{
		id: "garda-agentic-mini",
		name: "Garda Agentic Mini",
		provider: "Neosantara",
	},

	{ id: "gemma-3-27b-it", name: "Gemma 3 27b It", provider: "Google" },
	{
		id: "gemini-3-pro-preview",
		name: "Gemini 3 Pro Preview",
		provider: "Google",
	},
	{
		id: "gemini-3-flash-preview",
		name: "Gemini 3 Flash Preview",
		provider: "Google",
	},
	{
		id: "gemini-3.1-pro-preview",
		name: "Gemini 3.1 Pro Preview",
		provider: "Google",
	},
	{
		id: "gemini-3.1-flash-lite-preview",
		name: "Gemini 3.1 Flash Lite Preview",
		provider: "Google",
	},
	{ id: "gemini-3.5-flash", name: "Gemini 3.5 Flash", provider: "Google" },
	{ id: "gemini-3-flash", name: "Gemini 3 Flash", provider: "Google" },
	{ id: "claude-sonnet-4-6", name: "Claude Sonnet 4 6", provider: "Anthropic" },
	{ id: "claude-opus-4-6", name: "Claude Opus 4 6", provider: "Anthropic" },
	{ id: "gpt-5-nano", name: "GPT 5 Nano", provider: "OpenAI" },
	{ id: "gpt-5.4-nano", name: "GPT 5.4 Nano", provider: "OpenAI" },
	{
		id: "text-embedding-3-small",
		name: "Text Embedding 3 Small",
		provider: "OpenAI",
	},
	{ id: "kimi-k2", name: "Kimi K2", provider: "Moonshot" },
	{ id: "claude-4.5-sonnet", name: "Claude 4.5 Sonnet", provider: "Anthropic" },
	{ id: "claude-4.5-opus", name: "Claude 4.5 Opus", provider: "Anthropic" },
	{ id: "imagen-4.0-fast", name: "Imagen 4.0 Fast", provider: "Google" },
	{ id: "grok-code-fast", name: "Grok Code Fast", provider: "xAI" },
	{
		id: "grok-4.1-fast-non-reasoning",
		name: "Grok 4.1 Fast Non Reasoning",
		provider: "xAI",
	},
	{
		id: "grok-4.1-fast-reasoning",
		name: "Grok 4.1 Fast Reasoning",
		provider: "xAI",
	},
	{
		id: "grok-4.20-non-reasoning",
		name: "Grok 4.20 Non Reasoning",
		provider: "xAI",
	},
	{ id: "grok-4.3", name: "Grok 4.3", provider: "xAI" },
	{ id: "grok-imagine-image", name: "Grok Imagine Image", provider: "xAI" },
	{ id: "deepseek-v4-flash", name: "Deepseek V4 Flash", provider: "DeepSeek" },
	{ id: "deepseek-v4-pro", name: "Deepseek V4 Pro", provider: "DeepSeek" },
	{ id: "glm-4.7-flash", name: "Glm 4.7 Flash", provider: "Zhipu AI" },
	{
		id: "longcat-flash-thinking",
		name: "Longcat Flash Thinking",
		provider: "Longcat",
	},
	{ id: "devstral-2", name: "Devstral 2", provider: "Mistral AI" },
	{ id: "llama-3.1-8b-wse", name: "Llama 3.1 8b Wse", provider: "Meta" },
	{ id: "qwen3-235b-wse", name: "Qwen3 235b Wse", provider: "Alibaba" },
	{ id: "gpt-image-2", name: "GPT Image 2", provider: "OpenAI" },
	{ id: "sea-lion-v4-27b-it", name: "Sea Lion V4 27b It", provider: "Other" },
	{
		id: "sahabat-ai-llama-v4",
		name: "Sahabat Ai Llama V4",
		provider: "Neosantara",
	},
	{ id: "mistral-nemotron", name: "Mistral Nemotron", provider: "Mistral AI" },
	{
		id: "granite-3-8b-instruct",
		name: "Granite 3 8b Instruct",
		provider: "IBM",
	},
	{
		id: "llama-3.3-nemotron-super-49b-v1.5",
		name: "Llama 3.3 Nemotron Super 49b V1.5",
		provider: "Meta",
	},
	{ id: "minimax-m2.5", name: "Minimax M2.5", provider: "Moonshot" },
	{ id: "step-3.5-flash", name: "Step 3.5 Flash", provider: "Moonshot" },
	{
		id: "hermes-2-pro-mistral-7b",
		name: "Hermes 2 Pro Mistral 7b",
		provider: "Mistral AI",
	},
	{ id: "gemma2-9b-it", name: "Gemma2 9b It", provider: "Google" },
	{ id: "qwen3-32b", name: "Qwen3 32b", provider: "Alibaba" },
	{ id: "gpt-oss-20b", name: "GPT Oss 20b", provider: "OpenAI" },
	{ id: "llama-3.2-11b", name: "Llama 3.2 11b", provider: "Meta" },
	{ id: "apriel-1.6-thinker", name: "Apriel 1.6 Thinker", provider: "Other" },
	{
		id: "neosantara-gen-2045",
		name: "Neosantara Gen 2045",
		provider: "Neosantara",
	},
	{ id: "sdxl-lightning", name: "Sdxl Lightning", provider: "Stability AI" },
	{
		id: "stable-diffusion-v1-5-img2img",
		name: "Stable Diffusion V1 5 Img2img",
		provider: "Stability AI",
	},
	{ id: "llama-guard-3-8b", name: "Llama Guard 3 8b", provider: "Meta" },
	{ id: "nv-embed-v1", name: "Nv Embed V1", provider: "Meta" },
	{ id: "kimi-k2:latest", name: "Kimi K2 Latest", provider: "Moonshot" },
	{ id: "kimi-k2:search", name: "Kimi K2 Search", provider: "Moonshot" },
	{ id: "kimi-k2:research", name: "Kimi K2 Research", provider: "Moonshot" },
	{ id: "kimi-k1", name: "Kimi K1", provider: "Moonshot" },
	{ id: "kimi-k2:math", name: "Kimi K2 Math", provider: "Moonshot" },
	{ id: "kimi-k2:silent", name: "Kimi K2 Silent", provider: "Moonshot" },
	{ id: "glm-4.6", name: "Glm 4.6", provider: "Zhipu AI" },
	{ id: "glm-4.6-plus", name: "Glm 4.6 Plus", provider: "Zhipu AI" },
	{ id: "glm-4.6v-flash", name: "Glm 4.6v Flash", provider: "Zhipu AI" },
	{ id: "glm-4.5-flash", name: "Glm 4.5 Flash", provider: "Zhipu AI" },
	{ id: "glm-4.7", name: "Glm 4.7", provider: "Zhipu AI" },
	{
		id: "whisper-large-v3-turbo",
		name: "Whisper Large V3 Turbo",
		provider: "OpenAI",
	},
	{ id: "whisper-large-v3", name: "Whisper Large V3", provider: "OpenAI" },
	{
		id: "mistral-voxtral-mini",
		name: "Mistral Voxtral Mini",
		provider: "Mistral AI",
	},
	{ id: "claude-3-haiku", name: "Claude 3 Haiku", provider: "Anthropic" },
	{ id: "amazon-nova-micro", name: "Amazon Nova Micro", provider: "Amazon" },
	{
		id: "mistral-small-latest",
		name: "Mistral Small Latest",
		provider: "Mistral AI",
	},
	{
		id: "mistral-large-latest",
		name: "Mistral Large Latest",
		provider: "Mistral AI",
	},
	{ id: "claude-3-5-sonnet", name: "Claude 3 5 Sonnet", provider: "Anthropic" },
	{ id: "claude-3-5-haiku", name: "Claude 3 5 Haiku", provider: "Anthropic" },
	{ id: "claude-4-5-haiku", name: "Claude 4 5 Haiku", provider: "Anthropic" },
	{
		id: "claude-3-5-sonnet-v2",
		name: "Claude 3 5 Sonnet V2",
		provider: "Anthropic",
	},
	{ id: "claude-3-7-sonnet", name: "Claude 3 7 Sonnet", provider: "Anthropic" },
	{ id: "amazon-nova-lite", name: "Amazon Nova Lite", provider: "Amazon" },
	{ id: "amazon-nova-pro", name: "Amazon Nova Pro", provider: "Amazon" },
	{
		id: "llama-3-2-11b-vision",
		name: "Llama 3 2 11b Vision",
		provider: "Meta",
	},
	{ id: "titan-image-g1", name: "Titan Image G1", provider: "Amazon" },
	{ id: "luma-ray2-720p", name: "Luma Ray2 720p", provider: "Luma" },
	{ id: "luma-ray2-540p", name: "Luma Ray2 540p", provider: "Luma" },
	{ id: "deepseek-r1", name: "Deepseek R1", provider: "DeepSeek" },
	{ id: "kimi-k2-thinking", name: "Kimi K2 Thinking", provider: "Moonshot" },
	{ id: "kimi-k2.5", name: "Kimi K2.5", provider: "Moonshot" },
	{
		id: "nusa-embedding-0001",
		name: "Nusa Embedding 0001",
		provider: "Neosantara",
	},
	{
		id: "gemini-embedding-001",
		name: "Gemini Embedding 001",
		provider: "Google",
	},
	{ id: "deepseek-ocr", name: "Deepseek Ocr", provider: "DeepSeek" },
	{ id: "glm-ocr", name: "Glm Ocr", provider: "Zhipu AI" },
];

const ProviderIcon = ({ provider }) => {
	const [error, setError] = useState(false);

	const p = provider ? provider.toLowerCase() : "";

	if (p === "longcat") {
		return (
			<img
				src="https://avatars.githubusercontent.com/u/229435942?s=48&v=4"
				alt={provider}
				className="w-3.5 h-3.5 sm:w-4 sm:h-4 object-contain shrink-0 rounded-md"
				onError={() => setError(true)}
			/>
		);
	}

	if (!provider || error || provider === "Other" || provider === "Neosantara") {
		return <Cpu size={14} className="text-blue-400 sm:w-4 sm:h-4 shrink-0" />;
	}

	let iconName = p;
	if (p === "zhipu ai") iconName = "zhipu";
	if (p === "mistral ai") iconName = "mistral";
	if (p === "stability ai") iconName = "stability";
	if (p === "alibaba") iconName = "qwen";
	if (p === "anthropic") iconName = "claude";
	if (p === "xai") iconName = "grok";
	if (p === "moonshot") iconName = "moonshot";
	if (p === "ibm") iconName = "ibm";
	if (p === "amazon") iconName = "aws";

	const monochromeIcons = ["openai", "grok", "moonshot", "ibm"];
	const suffix = monochromeIcons.includes(iconName) ? "" : "-color";

	const url = `https://unpkg.com/@lobehub/icons-static-webp@1.78.0/dark/${iconName}${suffix}.webp`;

	return (
		<img
			src={url}
			alt={provider}
			className="w-3.5 h-3.5 sm:w-4 sm:h-4 object-contain shrink-0"
			onError={() => setError(true)}
		/>
	);
};

const ModelSelector = ({ selectedModel, onSelectModel }) => {
	const [isOpen, setIsOpen] = useState(false);
	const dropdownRef = useRef(null);

	const selected = MODELS.find((m) => m.id === selectedModel) || MODELS[0];

	useEffect(() => {
		const handleClickOutside = (event) => {
			if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
				setIsOpen(false);
			}
		};
		document.addEventListener("mousedown", handleClickOutside);
		return () => document.removeEventListener("mousedown", handleClickOutside);
	}, []);

	return (
		<div className="relative" ref={dropdownRef}>
			<button
				onClick={() => setIsOpen(!isOpen)}
				className="flex items-center gap-1.5 sm:gap-2 px-2 py-1.5 sm:px-3 sm:py-1.5 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-lg text-xs sm:text-sm text-gray-200 transition-colors"
			>
				<ProviderIcon provider={selected.provider} />
				<span className="font-medium max-w-[100px] sm:max-w-none truncate">
					{selected.name}
				</span>
				<ChevronDown
					size={14}
					className={`text-gray-400 transition-transform ${isOpen ? "rotate-180" : ""}`}
				/>
			</button>

			{isOpen && (
				<div className="absolute top-full right-0 mt-2 w-64 bg-gray-800 border border-gray-700 rounded-xl shadow-xl shadow-black/50 z-50 overflow-hidden">
					<div className="p-2">
						<div className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-2 pb-2 pt-1 border-b border-gray-700 mb-1">
							Pilih Model AI
						</div>
						<div className="max-h-64 overflow-y-auto pr-1 custom-scrollbar">
							{MODELS.map((model) => (
								<button
									key={model.id}
									onClick={() => {
										onSelectModel(model.id);
										setIsOpen(false);
									}}
									className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors flex items-center gap-2.5 ${
										selectedModel === model.id
											? "bg-blue-600/20 text-blue-200"
											: "text-gray-300 hover:bg-gray-700"
									}`}
								>
									<ProviderIcon provider={model.provider} />
									<div className="flex flex-col gap-0.5 overflow-hidden">
										<span className="font-medium truncate">{model.name}</span>
										<span className="text-[11px] opacity-60 truncate">
											{model.provider}
										</span>
									</div>
								</button>
							))}
						</div>
					</div>
				</div>
			)}
		</div>
	);
};

export default ModelSelector;

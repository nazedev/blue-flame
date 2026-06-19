import { useEffect, useRef } from "react";
import mermaid from "mermaid";

mermaid.initialize({
	startOnLoad: false,
	theme: "dark",
	securityLevel: "loose",
	fontFamily: "Inter, system-ui, sans-serif",
});

const MermaidRenderer = ({ code }) => {
	const ref = useRef(null);

	useEffect(() => {
		if (ref.current) {
			try {
				mermaid
					.render(`mermaid-${Math.random().toString(36).substr(2, 9)}`, code)
					.then(({ svg }) => {
						if (ref.current) {
							ref.current.innerHTML = svg;
						}
					})
					.catch((e) => {
						console.error("Mermaid parsing error:", e);
						if (ref.current) {
							ref.current.innerHTML = `<div class="text-red-400 bg-red-950/50 p-4 rounded-lg border border-red-900/50 text-sm overflow-x-auto">Failed to render diagram: ${e.message}</div>`;
						}
					});
			} catch (e) {
				console.error(e);
			}
		}
	}, [code]);

	return (
		<div className="my-4 flex justify-center bg-gray-900 border border-gray-800 rounded-xl p-4 overflow-x-auto">
			<div ref={ref} className="mermaid-diagram" />
		</div>
	);
};

export default MermaidRenderer;

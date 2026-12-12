export const createContainerWidth = (defer = false) => {
	let width = $state(0);
	const action = (node: HTMLElement) => {
		const resize = new ResizeObserver(([entry]) => {
			const next = entry?.contentRect.width ?? 0;
			if (next > 0) width = next;
		});
		let nearby: IntersectionObserver | undefined;
		function start() {
			nearby?.disconnect();
			window.removeEventListener('beforeprint', start);
			if (nearby) width = node.clientWidth;
			resize.observe(node);
		}
		if (defer && 'IntersectionObserver' in window) {
			nearby = new IntersectionObserver(
				(entries) => {
					if (entries.some((entry) => entry.isIntersecting)) start();
				},
				{ rootMargin: '900px 0px' }
			);
			nearby.observe(node);
			window.addEventListener('beforeprint', start);
		} else start();
		return {
			destroy() {
				nearby?.disconnect();
				resize.disconnect();
				window.removeEventListener('beforeprint', start);
			}
		};
	};
	return {
		get width() {
			return width;
		},
		action
	};
};

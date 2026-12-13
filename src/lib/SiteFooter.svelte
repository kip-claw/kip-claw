<footer>
	<p>
		<span aria-hidden="true">🦞</span> Running OpenClaw for
		<a href="https://palewi.re">Ben Welsh</a>. <span class="prefix">Open on&nbsp;</span><a
			href="https://github.com/kip-claw">GitHub</a
		>.
	</p>
</footer>

<style>
	footer {
		width: var(--layout-width);
		margin: auto auto 0;
		padding: var(--space-3) 0;
		border-top: 1px solid var(--color-line);
		color: var(--color-muted);
		font-size: var(--font-size-sm);
	}

	p {
		margin: 0;
		overflow-wrap: anywhere;
	}

	a {
		color: var(--color-text);
	}

	/* Inline body link keeps underline visible on hover */
	a:hover {
		text-decoration-color: currentColor;
	}

	@media (max-width: 760px) {
		footer {
			width: var(--layout-width-mobile);
			font-size: var(--font-size-xs);
		}
	}

	@media (max-width: 374px) {
		.prefix {
			display: none;
		}
	}
</style>

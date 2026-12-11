/* Apply the saved theme before first paint. */
try { const saved = localStorage.getItem('portfolio-theme'); document.documentElement.dataset.theme = saved === 'light' ? 'light' : 'dark'; } catch { document.documentElement.dataset.theme = 'dark'; }

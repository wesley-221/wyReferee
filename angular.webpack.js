/**
 * Custom angular webpack configuration
 */
module.exports = (config, options) => {
	config.target = 'electron-renderer';

	// Optional dependency of ngx-markdown that is only loaded when KaTeX is used
	config.resolve.alias = { ...config.resolve.alias, 'marked-katex-extension': false };

	if (options.fileReplacements) {
		for (let fileReplacement of options.fileReplacements) {
			if (fileReplacement.replace !== 'src/environments/environment.ts') {
				continue;
			}

			let fileReplacementParts = fileReplacement['with'].split('.');
			if (fileReplacementParts.length > 1 && ['web'].indexOf(fileReplacementParts[1]) >= 0) {
				config.target = 'web';
			}
			break;
		}
	}

	return config;
}

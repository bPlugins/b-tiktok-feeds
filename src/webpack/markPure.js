// Webpack loader for bpl-tools: tells the minifier that these calls do nothing else, so the ones whose result is never used are left out of the build.
module.exports = source => source
	.replace(/= new SVGSanitizer\(/g, '= /* @__PURE__ */ new SVGSanitizer(')
	.replace(/(^|[^\w.$])__\(/g, '$1/* @__PURE__ */ __(');

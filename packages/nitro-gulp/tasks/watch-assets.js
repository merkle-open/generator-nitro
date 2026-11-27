const config = require('config');
const utils = require('../lib/utils');

module.exports = (gulp) => {
	const delay = config.get('nitro.watch.delay');
	const projectPath = utils.getProjectPath();

	return () => {
		const options = {
			delay,
			cwd: projectPath,
		};
		const copyAssetsSrc = config.has('gulp.copyAssets')
			? config
					.get('gulp.copyAssets')
					.map((o) => o.src)
					.filter(Boolean)
			: [];
		const minifyImagesSrc = config.has('gulp.minifyImages')
			? config
					.get('gulp.minifyImages')
					.map((o) => o.src)
					.filter(Boolean)
			: [];
		const svgSpritesSrc = config.has('gulp.svgSprites')
			? config
					.get('gulp.svgSprites')
					.flatMap((o) => o.src)
					.filter(Boolean)
			: [];

		let watcherCount = 0;
		if (copyAssetsSrc.length) {
			gulp.watch(copyAssetsSrc, options, gulp.series('copy-assets'));
			watcherCount++;
		}

		if (minifyImagesSrc.length) {
			gulp.watch(minifyImagesSrc, options, gulp.series('minify-images'));
			watcherCount++;
		}

		if (svgSpritesSrc.length) {
			gulp.watch(svgSpritesSrc, options, gulp.series('svg-sprites'));
			watcherCount++;
		}

		if (watcherCount === 0) {
			process.stdout.write('No watch sources configured in config/default/gulp.js\n');
			return Promise.resolve();
		}
	};
};

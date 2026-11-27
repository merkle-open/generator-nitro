const assert = require('node:assert/strict');
const { test } = require('node:test');
const config = require('config');
const watchAssets = require('../tasks/watch-assets');

function configure(t, sources) {
	const values = {
		'nitro.watch.delay': 100,
		'nitro.basePath': process.cwd(),
		...sources,
	};
	t.mock.method(config, 'has', (key) => Object.hasOwn(values, key));
	t.mock.method(config, 'get', (key) => values[key]);
}

test('completes when no watch sources are configured', async (t) => {
	configure(t, {
		'gulp.copyAssets': [{ src: '' }],
		'gulp.minifyImages': [{ src: '' }],
		'gulp.svgSprites': [{ src: '' }],
	});
	const gulp = { watch: t.mock.fn(), series: t.mock.fn() };
	t.mock.method(process.stdout, 'write', () => true);

	await watchAssets(gulp)();

	assert.equal(gulp.watch.mock.callCount(), 0);
});

test('registers each configured watcher', (t) => {
	configure(t, {
		'gulp.copyAssets': [{ src: 'assets/**/*' }, { src: '' }],
		'gulp.minifyImages': [{ src: 'images/**/*' }],
		'gulp.svgSprites': [{ src: ['icons/*.svg', 'symbols/*.svg'] }],
	});
	const gulp = { watch: t.mock.fn(), series: t.mock.fn((name) => name) };

	watchAssets(gulp)();

	assert.deepEqual(
		gulp.watch.mock.calls.map(({ arguments: args }) => [args[0], args[2]]),
		[
			[['assets/**/*'], 'copy-assets'],
			[['images/**/*'], 'minify-images'],
			[['icons/*.svg', 'symbols/*.svg'], 'svg-sprites'],
		],
	);
});

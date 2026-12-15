'use strict';

/**
 * Render the Hero main title as an airy two-tier architectural lockup
 * (`时钟弦振` above `CLocK PARAlĐoX`) so both Chinese and Latin glyphs
 * breathe cleanly without crowding on any screen size.
 */
hexo.extend.filter.register('after_render:html', function (html) {
  return html.replace(
    /<h1 id="site-title">时钟弦振CLocK PARAlĐoX<\/h1>/,
    '<h1 id="site-title" aria-label="时钟弦振CLocK PARAlĐoX">' +
      '<span class="hero-title-cn">时钟弦振</span>' +
      '<span class="hero-title-en">CLocK PARAlĐoX</span>' +
    '</h1>'
  );
});

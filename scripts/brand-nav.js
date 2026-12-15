'use strict';

/**
 * Keep the Hero main title as `时钟弦振CLocK PARAlĐoX` while rendering
 * the top-left navbar brand specifically as `时钟弦振//CLocK PARAlĐoX`.
 */
hexo.extend.filter.register('after_render:html', function (html) {
  return html.replace(
    /(<a class="nav-site-title"[^>]*>[\s\S]*?<span class="site-name">)([^<]*)(<\/span>)/,
    '$1时钟弦振//CLocK PARAlĐoX$3'
  );
});

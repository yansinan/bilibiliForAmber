'use strict';

/**
 * @param {Egg.Application} app - egg application
 */
module.exports = app => {
  const { router, controller } = app;
  router.get('/video/:bvid', controller.page.video);
  router.get(['/m',"/manage"], controller.manage.manage);

  router.get('/video/list/:bvid', controller.page.listVideos);
  router.get("/favorites/:name",controller.page.favorites);
  
  router.get('/api/proxy', controller.api.proxy);//代理访问
  router.get('/api/video/:bvid', controller.api.video);//播放视频
  router.get('/api/download/:bvid', controller.api.download);//下载视频
  // router.get('/api/add/:bvid', controller.api.add);//添加视频或专辑？
};

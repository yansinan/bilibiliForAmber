/*
 * @Author: dr 
 * @Date: 2022-05-30 06:16:45 
 * @Last Modified by: dr
 * @Last Modified time: 2022-05-30 06:17:08
 */

//const MjpegProxy = Symbol('Application#MjpegProxy');

// 用于网站前后端的ws客户端
const {WSVideoPlayTimeManage} = require('./WSVideoPlayTimeManage');
module.exports = {

  initWebSocket(server){
    const app=this;
    app.wss=WSVideoPlayTimeManage.getServer(app,server);
    return WSVideoPlayTimeManage.wss;
  }
};


//const MjpegProxy = Symbol('Application#MjpegProxy');
const {WSWebsiteClient} = require('./websocket')
module.exports = {

  initWebSocket(server){
    const app=this;
    app.wss=WSWebsiteClient.getServer(app,server);
    return WSWebsiteClient.wss;
  }
};


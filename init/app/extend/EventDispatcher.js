// 引入 events 模块
var events = require('events');

class EventDispatcher extends events.EventEmitter{
    addEventListener(eventName,listener,options){
        super.addListener(eventName,listener,options)
    }
    dispatch(eventName,...args){
        super.emit(eventName,...args);
        return {eventName,...args}
    }
}

module.exports={EventDispatcher}
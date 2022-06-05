/*
 * @Author: dr 
 * @Date: 2022-05-30 07:47:03 
 * @Last Modified by: dr
 * @Last Modified time: 2022-06-04 23:57:11
 */
// 标准msg类，用于websocket通信
// type="command"   执行函数
// event    服务器事件
// 
class WSMsg{
    // 发送给某人
    static jsonTo(from,to,data,inEvent=false){
        return this.msgTo(from,to || "*",data,inEvent).json;
    }
    static jsonToAll(from,data,inEvent=false){
        return this.msgTo(from,"*",data,inEvent).json;
    }
    static msgTo(from,to="*",data,inEvent=false){
        let type="unknown";
        let event = undefined;
        if(data.command)type="command";
        if(data.event || inEvent){
            type="event";
            event=inEvent || data.event;
        }

        return new WSMsg({
            id:from,
            target:to,
            type,
            data,
            event,
        })
    }

    id="view";
    type="command";
    target="*";
    time=Date.now();
    data={
        command:"updateStatus",
        params:"",
        msg:"",
    }
    constructor(inData){
        this.time=Date.now();
        Object.assign(this,inData);        
    }
    get json(){
        const obj=Object.assign({},this);
        delete obj.json;
        return JSON.stringify(obj)
    }
}
const WSMessage=WSMsg;

// module.exports = {WSMessage,WSMsg};
export {WSMsg,WSMessage};
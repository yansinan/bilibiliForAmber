/*
 * @Author: dr 
 * @Date: 2022-05-30 07:47:03 
 * @Last Modified by: dr
 * @Last Modified time: 2022-05-30 07:58:26
 */
// 标准msg类，用于websocket通信
export class WSMsg{
    static jsonToAll(from,data,to="*",inType=""){
        return this.msgToAll(from,data,to="*",inType="").json;
    }
    static msgToAll(from,data,to="*",inType=""){
        let type=inType;
        if(data.command)type="command";
        return new WSMsg({
            id:from,
            target:to,
            type,
            data,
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
export const WSMessage=WSMsg;
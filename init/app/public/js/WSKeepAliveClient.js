import {WebSocketKeepAlive,WSMsg} from './websocket.js';
export {WSMsg}
// CLIENT_CREATE    有其他客户端接入
export class WSKeepAliveClient extends EventTarget{
    
    static dictClients={};

    // // websocket公用
    static get self(){  return this; }
    static wsDispatcher={};
    // static get wsDispatcher(){  return this.#wsDispatcher; }
    static get ws(){ return this.wsDispatcher.ws; }
    static get role(){ return this.wsDispatcher.role; }
    static get id(){ return this.wsDispatcher.id; }

    //将ws的事件映射出去
    static addEventListener(type, listener, options){
        const self=this.self;
        self.wsDispatcher.addEventListener(type, listener, options)
    }
    static dispatchEvent(params){
        const self=this.self;
        params=params || {};
        params.dispatcher=self;
        self.wsDispatcher.dispatchEvent(params);
    };
    static initWebsocket(url,role,id){
        const self=this.self;
        self.wsDispatcher=new WebSocketKeepAlive(url,role,id);
        self.addEventListener("WEBSOCKET_CONNECTED",(e)=>{
            //0 (WebSocket.CONNECTING)正在链接中
            //1 (WebSocket.OPEN)已经链接并且可以通讯
            //2 (WebSocket.CLOSING)        连接正在关闭
            //3 (WebSocket.CLOSED)        连接已关闭或者没有链接成功
            const ws=self.ws;
            // const dataFetchAll={
            //     id:self.id,
            //     type:"command",
            //     target:"*",
            //     time:Date.now(),
            //     data:{
            //         command:"updateStatus",
            //         params:"",
            //         msg:"",
            //     }
            // }
            // if(ws.readyState==1)ws.send(JSON.stringify(dataFetchAll));
            // 初次链接先同步所有客户端状态
            const jsonFetchAll=WSMsg.jsonToAll(self.id,{
                    command:"updateStatus",
            })
            if(ws.readyState==1)ws.send(jsonFetchAll);
            else self.dispatchEvent(new CustomEvent("WEBSOCKET_DISCONNECT",{detail:ws}));
        })
        self.addEventListener("UPDATE_STATUS",(e)=>{
            let resStatus=e.detail.data;
            const idClient=e.detail.id;
            // 对应的运程客户端id同步状态
            const client=self.updateStatus(idClient,resStatus);
        })
        // 对消息分类后重新触发
        self.addEventListener("WEBSOCKET_MESSAGE",(e)=>{
            let data=e.detail;
            let isBinary=data instanceof Blob;
            try{
                data=isBinary ? data : JSON.parse(data);
            }catch(e){
                debugger;
                console.debug("JOSN.parase error",e);
            }
            if(isBinary){
                debugger
            }else{
                // console.log("ws msg:",data);
                // 所有事件类的消息，自动按data.event触发;
                self.dispatchEvent(new CustomEvent(data.event || "UPDATE_STATUS",{detail:data}));
                // 分发到对应的camera实例
                data.id && self.dictClients[data.id] && self.dictClients[data.id].dispatchEvent(new CustomEvent("SERVER_MESSAGE",{detail:data}));
                data.id && self.dictClients[data.id] && self.dictClients[data.id].dispatchEvent(new CustomEvent(data.event || "UPDATE_STATUS",{detail:data}));
            }
        })
        return this.self.ws;
    }
    // 通过初始化的设备信息，实例一个client
    static updateStatus(idClient,objStatus){
        const self=this.self;
        if(!objStatus || (!idClient && !objStatus.id && (!objStatus.misc || !objStatus.misc.imei)) ){
            return false
        }
        idClient= idClient || (objStatus.misc && objStatus.misc.imei) || objStatus.id ;
        // 检查是否新建
        
        if(!self.dictClients[idClient]){
            // 新实例，并触发事件
            self.dictClients[idClient] = self.dictClients[idClient] || new self(idClient);
            self.dictClients[idClient].status=objStatus; //这里先更新，才会获取urlImgLatest
            self.dispatchEvent(new CustomEvent("CLIENT_CREATE",{detail:{client:self.dictClients[idClient]}}))
        }else{
            self.dictClients[idClient].status=objStatus;
        }
        self[idClient]=self.dictClients[idClient];
        return {idClient,objStatus};
    }

    id;
    #isSyncStatus=false;//启用定时刷新状态
    #hasReplied=false; //请求是否返回结果
    timeCheck=10000;
    timerStatus=false;
    timerCheckConnection=false;
    __status={

    };
    constructor(imei) {

        super();
        this.id=imei;
        // 监听websocket断开
        //self.addEventListener("WEBSOCKET_CONNECTED",(e)=>{
        //    // this.#camera.remoteStatus();
        //})
        function eClosed(e){
            this.status=false;
        }
        function eMessageSent(e){
            this.hasReplied=true;
        }
        this.class.addEventListener("WEBSOCKET_CLOSED",eClosed)
        this.class.addEventListener("WEBSOCKET_DISCONNECT",eClosed)

        this.addEventListener("SERVER_MESSAGE",eMessageSent); //收到任何msg
        this.addEventListener("PONG",(e)=>{
            this.status=e.detail.data;
        }); //收到任何msg
        //this.addEventListener("WEBSOCKET_SERVER_SENT",eMessageSent); //发送的命令有反馈

    }
    get class(){return this.constructor};
    get ws(){return this.constructor.ws};
    get urlImgLatest(){return this.status.urlImgLatest}
    get status(){return this.__status}
    set status(v){
        if(!v){
            v={
                // net:false,
                // pm:false,
                // sim:false,
                // misc:false,
            }
            Object.assign(this.__status,v);
        }else{
            Object.assign(this.__status,v);
            // this.__status.urlImgLatest=this.__status.urlImgLatest || v.urlImgLatest;
            // v.net && Object.assign(this.__status.net,v.net);
            // v.pm && Object.assign(this.__status.pm,v.pm);
            // v.sim && Object.assign(this.__status.sim,v.sim);
            // v.misc && Object.assign(this.__status.misc,v.misc);
            // v.pmd && Object.assign(this.__status.pmd,v.pmd);

            this.dispatchEvent(new CustomEvent("CLIENT_CONNECTED",{detail:this.status}));
        }
        if(this.timerCheckConnection)clearTimeout(this.timerCheckConnection);
        this.dispatchEvent(new CustomEvent("CLIENT_REFRESH_STATUS",{detail:this.status}));
    }
    get isServerConnected(){return (this.ws && this.ws.readyState==1)}
    get isDeviceConnected(){
        const isDeviceConnected=this.hasReplied && this.status.net?true:false;
        return this.isServerConnected && isDeviceConnected
    }
    get isSyncStatus(){
        return this.#isSyncStatus;
        // return this.isDeviceConnected && this.#isSyncStatus;
    }
    set isSyncStatus(v){
        let that=this;
        this.#isSyncStatus=v;
        if(this.#isSyncStatus){
            this.remoteStatus();
            this.timerStatus=setTimeout(()=>{
                this.isSyncStatus=this.isSyncStatus;
                // 计时，超时则认为离线
                if(this.timerCheckConnection)clearTimeout(this.timerCheckConnection);
                this.timerCheckConnection=setTimeout(()=>{
                    // that.status=false;
                    that.hasReplied=false;
                },Math.floor(this.timeCheck/2));
            },this.timeCheck);
        }else{
            if(this.timerStatus)clearTimeout(this.timerStatus)
            if(this.timerCheckConnection)clearTimeout(this.timerCheckConnection);
        }
    }
    get hasReplied(){return this.#hasReplied}
    set hasReplied(v){
        // 服务器发送成功
        if(!v){
            this.dispatchEvent(new CustomEvent("CLIENT_DISCONNECT"));
        }
        this.#hasReplied=v;
    }
    //通用发送
    send(data){
        //0 (WebSocket.CONNECTING)正在链接中
        //1 (WebSocket.OPEN)已经链接并且可以通讯
        //2 (WebSocket.CLOSING)        连接正在关闭
        //3 (WebSocket.CLOSED)        连接已关闭或者没有链接成功
        data.target=this.id;
        if(this.isServerConnected)this.ws.send(JSON.stringify(data));
        else this.dispatchEvent(new CustomEvent("WEBSOCKET_DISCONNECT",{detail:this.ws}));
    }
    //获取设备状态
    remoteStatus(){
        let that=this;
        const data={
            id:this.class.id,
            role:this.class.role,
            type:"command",
            target:that.id || "*camera",
            time:Date.now(),
            data:{
                command:"updateStatus",
                params:"",
                msg:"",
            }
        }
        this.send(data);
    }
    // //发送拍照命令
    // remoteCapture(inStrCommand){
    //     const data={
    //         id:"web",
    //         type:"command",
    //         target:"camera",
    //         time:Date.now(),
    //         data:{
    //             command:inStrCommand || "cameraCapture",
    //             params:"",
    //             msg:"",//inStrCommand.split("camera")[1]+"拍照=>",
    //         }
    //     }
    //     this.send(data);
    // }
}

export class WSDuplexAliveClient extends WSKeepAliveClient{
    
    // 给服务器发送指令
    static command(strFun,params=[]){
        const self=this;
        const ws=self.ws;
        const jsonToSend=WSMsg.jsonTo(self.id,"server",{
            command:strFun,
            params,
        })
        if(ws.readyState==1)ws.send(jsonToSend);
    }
    // 给服务器发送事件
    static event(strEvent,data={}){
        const self=this;
        const ws=self.ws;
        data.event=strEvent || data.event;
        const jsonToSend=WSMsg.jsonTo(self.id,"server",data,data.event);
        if(ws.readyState==1)ws.send(jsonToSend);
    }
}
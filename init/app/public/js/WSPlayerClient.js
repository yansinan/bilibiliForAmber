import {WSKeepAliveClient,WSMsg,WSDuplexAliveClient} from './WSKeepAliveClient.js';


export class WSPlayerClient extends WSDuplexAliveClient{
    
    static initWebsocket(MY_ROLE,MY_ID){
        super.initWebsocket(`ws://${window.location.host}`,MY_ROLE,MY_ID);
        const self=this;
        // 本客户端连接服务器成功
        self.addEventListener("WEBSOCKET_CONNECTED",(e)=>{
            // // 初次链接获取服务器上的播放列表
            // const jsonToSend=WSMsg.jsonTo(MY_ID,"video",{
            //     command:"getPlaylist",
            // })
            // if(ws.readyState==1)ws.send(jsonToSend);
        })
        // 有其他客户端接入
        self.addEventListener("CLIENT_CREATE",this.eClientCreate);
        // 不同客户端接入的处理
        self.addEventListener("SERVER_CREATED",this.eServerCreated);
        self.addEventListener("MANAGER_CREATED",this.eManagerCreated);
        self.addEventListener("PLAYER_CREATED",this.ePlayerCreated);
        // 获取更新信息时会执行的函数
        self.addEventListener("UPDATE_STATUS",this.eUpdateStatus);
    }
    static __playlist=false;//播放列表
    static __listFavorites=[];//收藏夹列表
    static __objVideo={};//当前播放器视频
    static get playlist(){
        return this.__playlist;
    }
    static set playlist(v){
        if(!v)return;
        this.__playlist=v;
        this.dispatchEvent(new CustomEvent("UPDATE_PLAYLIST",{detail:this.__playlist}))
    }
    static get listFavorites(){
        return this.__listFavorites;
    }
    static set listFavorites(v){
        if(!v)return;
        this.__listFavorites=v;
        this.dispatchEvent(new CustomEvent("UPDATE_FAVORITES",{detail:this.__listFavorites}))
    }
    static get objVideo(){
        return this.__objVideo;
    }
    static set objVideo(v){
        if(!v)return;
        this.__objVideo=v;
        this.dispatchEvent(new CustomEvent("UPDATE_VIDEO",{detail:this.__objVideo}))
    }
    // 状态更新：检查dictClients
    static updateStatus(idClient,objStatus){
        super.updateStatus(idClient,objStatus);
        const {
            listFavorites, //收藏夹
            objPlaylist, //播放列表
            listClients, //客户端情况
            objVideo,//当前播放的视频
        }=objStatus;
        this.listFavorites=listFavorites;
        this.playlist=objPlaylist;
        this.objVideo=objVideo;

        return {idClient,objStatus};
    }
    // 任意客户端创建成功
    static eClientCreate(e){
        const that=this;
        let client=e.detail.client;
        // 播放端
        if(client.role=="video"){
            // debugger;
            that.dispatchEvent(new CustomEvent("PLAYER_CREATED",{detail:{client}}))
        }
        if(client.role=="parent"){
            // debugger;
            that.dispatchEvent(new CustomEvent("MANAGER_CREATED",{detail:{client}}))
        }
        // 服务器端
        if(client.id=="server"){
            that.dispatchEvent(new CustomEvent("SERVER_CREATED",{detail:{client}}))
            let {listClients,objPlaylist,listFavorites}=client.status;
            // 收到服务器返回的播放列表
            client.addEventListener("SERVER_RETURN_PLAYLIST",(e)=>{
                const ws=self.ws;
                // 服务器上的播放列表
                that.playlist=e.detail.data;
                // debugger
            })
            client.addEventListener("SERVER_RETURN_FAVORITES",(e)=>{
                const ws=self.ws;
                // 服务器上的播放列表
                that.listFavorites=e.detail.data;
                debugger
            })
            // client.addEventListener("SERVER_RETURN_PLAYER_COMMAND",(e)=>{
            //     // 服务器上的播放列表
            //     const {strFunName,params}=e.detail.data.strFunName;
            //     if(typeof that["strFunName"] == "function")that["strFunName"](params);
            // })
        }
        return client
    }
    static eServerCreated(e){
        const client=e.detail.client;
        return client
    }
    static eManagerCreated(e){
        const client=e.detail.client;
        return client
    }
    static ePlayerCreated(e){
        const client=e.detail.client;
        return client
    }
}
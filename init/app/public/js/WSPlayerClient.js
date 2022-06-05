import {WSKeepAliveClient,WSMsg,WSDuplexAliveClient} from './WSKeepAliveClient.js';
import {ControllerPlayer} from './ControllerPlayer.js';
import { getDuration } from './Timer.js';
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
    static __timerPlay={};//播放计时器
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
    static get timerPlay(){ return this.__timerPlay; }
    static set timerPlay(v){ this.__timerPlay=v || this.__timerPlay; }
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
    // that==WebSocketKeepAlive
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
                // e.currentTarget 被实例的最终继承类的server对象{id==server}
                const selfStatic=e.currentTarget.constructor;
                // 服务器上的播放列表
                selfStatic.playlist=e.detail.data;
                // that==WebSocketKeepAlive，不是子类继承后的set playlist
            })
            client.addEventListener("SERVER_RETURN_FAVORITES",(e)=>{
                // e.currentTarget 被实例的最终继承类的server对象{id==server}
                const selfStatic=e.currentTarget.constructor;
                // 服务器上的播放列表
                selfStatic.listFavorites=e.detail.data;
            })
            client.addEventListener("SERVER_RETURN_TIMER_PLAY",(e)=>{
                // e.currentTarget 被实例的最终继承类的server对象{id==server}
                const selfStatic=e.currentTarget.constructor;
                // 服务器上的播放列表
                selfStatic.timerPlay=e.detail.data.timer;
                selfStatic.dispatchEvent(new CustomEvent("TIMER_PLAY_"+e.detail.data.event,{detail:selfStatic.timerPlay}))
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
// require window,nunjucks,bootstrap
// window.$playlist
// 主要功能：playlist 收藏夹 当前播放视频
export class WSMediaCenter extends WSPlayerClient{
    static initWebsocket(MY_ROLE,MY_ID){
        super.initWebsocket(MY_ROLE,MY_ID)        
        // 此二监听放此处才能在服务器初次发送status时接收到事件；
        // this.addEventListener("UPDATE_PLAYLIST",this.eUpdatePlaylist)
        // this.addEventListener("UPDATE_FAVORITES",this.eUpdateFavorites)
        // this.addEventListener("UPDATE_VIDEO",this.eUpdateVideo)
        // this.addEventListener("TIMER_PLAY_TIME_PROGRESS",this.eTimerPlayProgress);
        this.addEventListener("TIMER_PLAY_TIME_OUT",this.eTimerPlayEnded);
    }

    // // // 播放列表更新
    static set playlist(v){
        super.playlist=v;
        // this==WSVideoPlayTimeManager
        const that=this;
        console.debug("[WSVideoPlayTimeManager]<playlist>{playlist.idxNow==}",that.__playlist.idxNow);
        // nunjucks渲染播放列表dom
        var strDomPlaylist = nunjucks.render('/templates/playlist.nj', { playlist: that.__playlist });
        let domToAppend=document.createRange().createContextualFragment(strDomPlaylist);
        // 添加到document
        const $containerPlaylist=window.$playlist.querySelector(".offcanvas-body");
        $containerPlaylist.replaceChildren(domToAppend)
        // 控制显示offcanvas
        const bOffcanvasPlaylist=bootstrap.Offcanvas.getOrCreateInstance(window.$playlist)
        bOffcanvasPlaylist.show();
        setTimeout(()=>{
            bOffcanvasPlaylist.hide();
        },1500)
    }


    // 主要功能：播放器播放控制和反馈
    static get $player(){return document};
    static get $timerPlay(){return window.$timerPlay;};

    // 用于命令同步的控制器
    static __controller=false;//ControllerPlayer()
    static get controller(){
        const that=this;
        // 初始化一个播放列表
        if(!that.__controller){
            that.__controller=new ControllerPlayer(that.$player);
            // 给controller添加监听
            // that.__controller.addEventListener("STATUS_LIST",that.eStatusPlaylistChanged)
            // that.__controller.addEventListener("STATUS_VIDEO",that.eStatusVideoChanged)
            // that.__controller.addEventListener("STATUS_TIMER",that.e)
            // that.__controller.addEventListener("STATUS_RESTING",that.e)
            // that.__controller.addEventListener("REQUEST_COMMAND",that.eRequestServerPlayer)
        }
        return that.__controller
    }; 
    // 播放器中的视频信息有更新
    static set objVideo(v){
        // this==WSVideoPlayer
        // 空播放器
        if(v && v.src && this.controller.load){
            // 变成了了新视频
            if(!this.__objVideo || v.src!=this.__objVideo.src && this.controller.load)this.controller.load(v);
        }else {
            console.error("[WSMediaCenter]<objVideo>更新时出错",v && v.src,this.controller)
        };

        super.objVideo=v;
    }
    // 播放计时器
    static set timerPlay(v){
        super.timerPlay=v;
        console.log(`[WSMediaCenter]<timerPlay> from server (timeLeft)`,getDuration(v.timeLeft));
        if(this.$timerPlay){
            let percent=(100-super.timerPlay.percent);
            this.$timerPlay.innerText= percent +"%";
            this.$timerPlay.setAttribute("aria-valuenow",percent);
            this.$timerPlay.style.setProperty("width",percent + "%");
        }
    }
    static eTimerPlayEnded(e){
        const selfStatic=e.dispatcher;//e.dispatcher类静态传输过来
        const timer=e.detail;
        console.warn("[播放时间结束！！]")
        selfStatic.controller.shutdown();
    }
    // // 收藏夹更新
    // // 注意：此函数中的this=WebSocketKeepAlive，不能用
    // static eUpdateFavorites(e){
    //     // const that=WSVideoPlayer;
    //     // debugger;
    // }
    // // // 播放列表更新
    // // // 注意：此函数中的this=WebSocketKeepAlive，不能用
    // // static eUpdatePlaylist(e){
    // //     const that=WSVideoPlayer;
    // // }
    // // 本地播放列表发生了变化
    // static eStatusPlaylistChanged(e){
    // }
    // // 当前播放视频有变化
    // // this==WSKeepAliveClient
    // static eUpdateVideo(e){
    //     const objVideoNow=e.detail;
    //     // WSVideoPlayer有controller
    // }
}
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
    static __timerPlay={};//播放计时器
    static __timerResting={};//休息计时器
    static get playlist(){
        return this.__playlist;
    }
    static set playlist(v){
        if(!v)return;
        this.__playlist=Object.assign(this.__playlist,v);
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
        this.__objVideo=Object.assign(this.__objVideo,v);;
        this.dispatchEvent(new CustomEvent("UPDATE_VIDEO",{detail:this.__objVideo}))
    }
    static get timerPlay(){ return this.__timerPlay; }
    static set timerPlay(v){ this.__timerPlay=v; }
    static get timerResting(){ return this.__timerResting; }
    static set timerResting(v){ this.__timerResting=v; }
    // 状态更新：检查dictClients
    static updateStatus(idClient,objStatus){
        super.updateStatus(idClient,objStatus);
        const {
            listFavorites, //收藏夹
            objPlaylist, //播放列表
            listClients, //客户端情况
            objVideo,//当前播放的视频
            objTimerPlay,
            objTimerResting,
        }=objStatus;
        // 请求继续播放的结果;
        // if(objStatus.event=="REQUEST_PLAY_EXTRA")debugger;
        if(listFavorites)this.listFavorites=listFavorites;
        if(objPlaylist)this.playlist=objPlaylist;
        if(objVideo)this.objVideo=objVideo;
        if(objTimerResting)this.timerResting=objTimerResting;
        if(objTimerPlay)this.timerPlay=objTimerPlay;
        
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
            client.addEventListener("SERVER_RETURN_TIMER_RESTING",(e)=>{
                // e.currentTarget 被实例的最终继承类的server对象{id==server}
                const selfStatic=e.currentTarget.constructor;
                // 服务器上的播放列表
                selfStatic.timerResting=e.detail.data.timer;
                selfStatic.dispatchEvent(new CustomEvent("TIMER_RESTING_"+e.detail.data.event,{detail:selfStatic.timerResting}))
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
import {ControllerPlayer,ControllerPlayerUI} from './ControllerPlayer.js';
import { getDuration } from './Timer.js';

export class WSMediaCenter extends WSPlayerClient{
    static initWebsocket(MY_ROLE,MY_ID){
        super.initWebsocket(MY_ROLE,MY_ID)        
        // 此二监听放此处才能在服务器初次发送status时接收到事件；
        // this.addEventListener("UPDATE_PLAYLIST",this.eUpdatePlaylist)
        // this.addEventListener("UPDATE_FAVORITES",this.eUpdateFavorites)
        // this.addEventListener("UPDATE_VIDEO",this.eUpdateVideo)
        // this.addEventListener("TIMER_PLAY_TIME_PROGRESS",this.eTimerPlayProgress);
        this.addEventListener("TIMER_PLAY_TIME_START",this.eTimerPlayStart);
        this.addEventListener("TIMER_RESTING_TIME_START",this.eTimerRestingStart);
        this.addEventListener("TIMER_PLAY_TIME_OUT",this.eTimerPlayEnded);
        this.addEventListener("TIMER_RESTING_TIME_OUT",this.eTimerRestingEnded);
        this.addEventListener("TIMER_RESTING_TIME_PAUSE",this.eTimerRestingEnded);
    }

    // // // 播放列表更新
    static set playlist(v){
        super.playlist=v;
        // this==WSVideoPlayTimeManager
        const that=this;
        if(v.list){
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
            // 移动到当前
            const $playlistUL=window.$playlist.querySelector(".list");
            const $itemNow=$playlistUL.querySelector(`[data-idx="${super.playlist.idxNow}"]`);
            const offset=$itemNow.offsetTop-20;
            $playlistUL && $playlistUL.scrollTo({top: offset, behavior: 'smooth'});
            // 稍后自动关闭
            setTimeout(()=>{
                bOffcanvasPlaylist.hide();
            },1500)

            // 滚动专辑到当前
            let bvidOfVideoNow=(super.playlist.list[super.playlist.idxNow]);
            bvidOfVideoNow=bvidOfVideoNow.src.split("/api/video/")[1];//"/api/video/BV18Z4y1W7hX?p=96&qn=16"
            bvidOfVideoNow=bvidOfVideoNow.split("?")[0];
            const $collection=document.querySelectorAll(`.collection[data-id="${bvidOfVideoNow}"]`);
            $collection && $collection.forEach(v=>{
                const $list=v.querySelector(".list");
                if($list){
                    const $itemNow=$list.querySelector(`[data-idx="${super.playlist.idxNow}"]`);
                    if($itemNow){
                        const offset=$itemNow.offsetLeft-$itemNow.clientWidth*2;
                        $list && $list.scrollTo({left: offset, behavior: 'smooth'});
                        $itemNow.classList.add("now");
                    }
                }
            })
        }
    }


    // 主要功能：播放器播放控制和反馈
    static get $playerController(){return window.$controllerPlayer || window.videoElement.parentElement};

    static get $timerContainer(){return window.$timerContainer}
    static get $timerPlay(){return window.$timerPlay;};
    static get $timerResting(){return window.$timerResting;};

    // 用于命令同步的控制器
    static __controller=false;//ControllerPlayerUI()
    static get controller(){
        const that=this;
        // 初始化一个播放列表
        if(!that.__controller){
            that.__controller=new ControllerPlayer(that.$playerController);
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
        const controller=this.controller;
        const vBefore=super.objVideo;
        // 同一个视频
        if(v && v.src && controller){
            // 同一个视频
            if(v.src==vBefore.src){
                if(!v.paused){
                    // 之前ended的视频又发回来：
                    if(vBefore.ended){
                        // if(v.ended==false)debugger;
                        if(v.ended)debugger;
                        else{//同一个视频，之前播完了，现在!ended
                            console.log(`[objVideo]同一个视频，之前播完了，现在!ended=>应该是重播`,v)
                            controller.load(v);
                        }
                    }else{
                        // console.log(`[objVideo]同一个视频，之前没播完，现在想继续=>resume`,v,vBefore)
                    }
                    controller.play();//变成!ended=>是循环播放
                }else{
                    controller.pause();
                }                
            }else{
                // 之前是空播放器
                if(!vBefore || !vBefore.src){
                    // 空播放器
                    if(controller.load){
                        // 变成了了新视频
                        if(!this.__objVideo || v.src!=this.__objVideo.src && controller.load)controller.load(v);
                    }
                }else{
                    // 之前有，后来新的
                    controller.load(v);
                }
            }
        }else {
            console.error("[WSMediaCenter]<objVideo>更新时出错",v,controller)
        };
        super.objVideo=v;
        controller.renderVideoInfo(v);
        controller.renderPlayback(v.currentTime,v.duration);
    }
    // // 展示视频信息
    // static renderVideoInfo(v){
    //     let $title=this.$playerController.querySelector(".videoInfo .title");
    //     if($title)$title.innerText=v.title;
    //     let $poster=this.$playerController.querySelector(".videoInfo .poster");
    //     if($poster)$poster.src=v.poster;
    //     let $playback=this.$playerController.querySelector(".videoInfo .playback.progress .progress-bar");
    //     debugger
    //     if($playback){
    //         // UI显示
    //         let percent=(v.currentTime/v.duration);
    //         this.$timerResting.innerText= `${v.currentTime}/${v.duration}`;
    //         this.$timerResting.setAttribute("aria-valuenow",percent);
    //         this.$timerResting.style.setProperty("width",percent + "%");
    //     }
    // }
    // 播放计时器
    static set timerPlay(v){
        super.timerPlay=v;
        // console.log(`[WSMediaCenter]<timerPlay> from server (timeLeft)`,getDuration(v.timeLeft));
        if(super.timerPlay){
            if(this.$timerPlay){
                // UI显示
                let percent=(100-super.timerPlay.percent);
                this.$timerPlay.innerText= percent +"%";
                this.$timerPlay.setAttribute("aria-valuenow",percent);
                this.$timerPlay.style.setProperty("width",percent + "%");
            }else debugger
            // 任意时刻获取信息，发现正在计时，显示计时器
            if(super.timerPlay.isTiming){
                // 隐藏休息计时器;
                this.$timerContainer && this.$timerContainer.classList.remove("resting");
                this.$timerContainer && this.$timerContainer.classList.add("playing");
            }
            // 任意时刻获取信息，发现计时结束，都要同步播放器关闭
            if(super.timerPlay.isEnded){
                // 隐藏播放计时器;
                this.$timerContainer && this.$timerContainer.classList.remove("playing");
                console.warn("[播放时间结束！！]")
                this.controller.shutdown();
            }
        }else{ //不应该;
            debugger;
        }

    }
    // 休息计时器
    static set timerResting(v){
        super.timerResting=v;
        // console.log(`[WSMediaCenter]<timerResting> from server (timePassed)`,getDuration(v.timePassed));
        if(super.timerResting){
            if(this.$timerResting){
                // UI显示
                let percent=(super.timerResting.percent);
                this.$timerResting.innerText= percent +"%";
                this.$timerResting.setAttribute("aria-valuenow",percent);
                this.$timerResting.style.setProperty("width",percent + "%");
            }else debugger
            // 任意时刻获取信息，发现正在休息计时，显示休息计时器;关闭播放器计时器
            if(super.timerResting.isTiming){
                // 隐藏播放计时器;
                this.$timerContainer && this.$timerContainer.classList.remove("playing");
                // 显示休息计时器;
                this.$timerContainer && this.$timerContainer.classList.add("resting");
                this.controller.shutdown();
            }
            if(super.timerResting.isEnded || super.timerResting.isPaused){
                // 隐藏休息计时器;
                this.$timerContainer && this.$timerContainer.classList.remove("resting");
            }
        }else { //不应该;
            debugger
        }

    }
    // 播放开始计时
    static eTimerPlayStart(e){
        const selfStatic=e.dispatcher;//e.dispatcher类静态传输过来
        const timer=e.detail;
        console.warn("[播放时间开始！！]")
        selfStatic.controller.openup();
        // 隐藏休息计时器;
        selfStatic.$timerContainer && selfStatic.$timerContainer.classList.add("playing");
        // selfStatic.$timerContainer && selfStatic.$timerContainer.classList.remove("resting");
        return {selfStatic,timer};
    }
    //子类继承要用 // 播放到时间
    static eTimerPlayEnded(e){
        const selfStatic=e.dispatcher;//e.dispatcher类静态传输过来
        const timer=e.detail;
        return {selfStatic,timer};
    }
    // 开始休息
    static eTimerRestingStart(e){
        const selfStatic=e.dispatcher;//e.dispatcher类静态传输过来
        const timer=e.detail;
        console.warn("[休息时间开始！！]")
        selfStatic.controller.shutdown();
        // 隐藏休息计时器;
        // selfStatic.$timerContainer && selfStatic.$timerContainer.classList.remove("playing");
        selfStatic.$timerContainer && selfStatic.$timerContainer.classList.add("resting");
        return {selfStatic,timer};
    }
    // 休息到时间
    static eTimerRestingEnded(e){
        const selfStatic=e.dispatcher;//e.dispatcher类静态传输过来
        const timer=e.detail;
        console.warn("[休息时间结束，可以继续播放了]")
        selfStatic.controller.openup();
        selfStatic.command("updateStatus",[]);
        // 同步服务器信息,更新播放列表？;
        return {selfStatic,timer};        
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
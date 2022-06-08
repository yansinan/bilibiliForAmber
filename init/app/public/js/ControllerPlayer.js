// 用于播放列表;
// import {ArrPlaylist,ObjVideo,ObjMedia,ObjCollection} from './playlist.js';

import { getDuration } from "./Timer.js";

export class ControllerPlayer extends EventTarget{

    //与服务器同步频率
    timerInternalSync=false;

    nowVideo=false;
    // UI
    $container=false;
    get $player(){return this.$container.querySelector("video")};
    // $player=false;

    dispatchEvent(event,detail){
        super.dispatchEvent(new CustomEvent(event,{detail}));
    }
    // STATUS_LIST
    // STATUS_VIDEO
    // STATUS_TIMER    
    // STATUS_RESTING
    constructor(in$container){
        if(!in$container)debugger
        super();
        this.$container=in$container || document.querySelector("video").parentElement;
        // 添加播放器监听
        this.initPlayer(this.$player);
        this.addEventListener("STATUS_VIDEO",this.eVideo)
    }
    //播放列表管理
    // clean(){}
    // addByCollection(){}
    // add(listVideos){}
    // del(listVideos){}

    // swap(){}
    
    // prev(){}
    // next(){
    //     // 判断是否符合更换的条件

    //     // 查找playlist
    //     let videoNext=this.playlist.next
    //     if(videoNext){
    //         // 加载下一个src&load
    //         this.load(videoNext)
    //         // play            
    //     }else debugger;

    // }
    //播放控制
    load(objMedia){
        if(!objMedia)debugger
        if(this.$player.load){
            this.$player.src=objMedia.src;
            this.$player.load();
            // this.$player.controls = false;
            this.$player.controls = true;
            this.$player.autoplay=objMedia.autoplay;

            return true;
        }
        return false
    }
    // play的返回函数
    resPlay(res){
        console.log(`[ControllerPlayer]$player is played`)
        return this;
    }
    play(){
        const that=this;
        if(!this.$player.play || !this.$player.paused)return false;
        // this.$player.controls = true;
        this.$player.play().then(res=>{
            that.resPlay(res);
        }).catch(e=>{
            let error=e.message;
            if(error!="play() failed because the user didn't interact with the document first."){
                console.error(`[ControllerPlayer]$player.play()错误：`,e.message);
                that.$player
                debugger;
            }
            else that.pause();
        })
    }
    pause(){
        if(!this.$player.pause)return false;
        this.$player.pause && this.$player.pause();
        return true;
    }
    get controls(){return this.$player && this.$player.controls};
    set controls(isEnable){
        // 不重复设置;
        if(this.controls===isEnable)return;
        if(!this.$player){
            throw new Error("没有$player或$player.controls")
        }
        this.$player.controls = isEnable;
    }
    // 关机不可操作
    shutdown(){
        if(!this.$player || !this.$player.pause)return false;//throw new Error("没有$player或$player.pause()");
        this.pause();
        this.controls=false;
    }
    openup(){
        this.controls=true;
    }

    // 给player添加监听
    initPlayer($p){
        const that=this;
        $p.addEventListener("playing",dispatchStatusPlayer); //当播放准备开始时(之前被暂停或者由于数据缺乏被暂缓)被触发
        $p.addEventListener("play",dispatchStatusPlayer);//当 paused 属性由 true 转换为 false 时触发 play 事件，事件触发原因一般为 play() 方法调用，或者 autoplay 标签设置。
        $p.addEventListener("pause",dispatchStatusPlayer);//媒体进入暂停状态，最常见的是通过pause()方法来触发。 当pause() 触发时pause状态只改变1次，并且媒体的pause变成 true。
        $p.addEventListener("ended",dispatchStatusPlayer);//达到了媒体的未尾或者没有更多可用的数据，将会引发一个ended事件
        $p.addEventListener("volumechange",dispatchStatusPlayer);
        $p.addEventListener("loadeddata",dispatchStatusPlayer); //the frame at the current playback position of the media has finished loading; often the first frame

        // 统一输出播放器状态的变化:这里的this是$player
        function dispatchStatusPlayer(e){
            const $player=e.target;
            const event=e.type;
            that.dispatchEvent("STATUS_VIDEO",{
                event,
                paused:$player.paused,
                ended:$player.ended,
                played:$player.played,
                currentTime :$player.currentTime,
                duration:$player.duration,
                volume:$player.volume,
                src:$player.src.replace(window.location.origin,""),
            })
            // 同步状态到class
            that.$container.classList.remove("playing","play","pause","ended","volumechange","loadeddata");
            that.$container.classList.add(event);
        }
        function stopInteral(){clearInterval(that.timerInternalSync);}
        // 播放时同步播放进度到服务器
        $p.addEventListener("playing",(e)=>{
            stopInteral()
            that.timerInternalSync=setInterval(()=>{
                const $player=that.$player;
                if(!$player)debugger;
                that.dispatchEvent("STATUS_VIDEO",{
                    event:"timeupdate",
                    paused:$player.paused,
                    ended:$player.ended,
                    played:$player.played,
                    currentTime :$player.currentTime,
                    duration:$player.duration,
                    volume:$player.volume,
                    src:$player.src.replace(window.location.origin,""),
                })
            },1000);
        });
        $p.addEventListener("pause",stopInteral);
        $p.addEventListener("ended",stopInteral);
        $p.addEventListener("loadeddata",stopInteral);
        $p.addEventListener("loadstart",stopInteral);
    }

    // 播放器事件
    eVideo(e){
        const event=e.detail.event;
        // 单个视频播放结束
        if(event=="ended"){
            // 考虑是否下一个
        }
        return event;
    }
}
// 带视频附属信息的
export class ControllerPlayerInfo extends ControllerPlayer{

    // 展示视频信息
    renderVideoInfo(v){
        const $videoInfo=this.$container.querySelector(".videoInfo");
        let $title=$videoInfo.querySelector(".title");
        if($title)$title.innerText=v.title;
        let $poster=$videoInfo.querySelector(".poster");
        if($poster && v.poster)$poster.src=v.poster;
    }
    renderPlayback(currentTime,duration){
        if(currentTime===undefined || duration===undefined)return false;
        // isNaN(currentTime)
        const $container=this.$container
        let $playback=this.$container.querySelector(".placyback.progress .progress-bar");
        if($playback){
            // UI显示
            let percent=Math.round((currentTime/duration)*100) || 0;
            $playback.innerText= `${getDuration(currentTime*1000)}/${getDuration(duration*1000)}`;
            $playback.setAttribute("aria-valuenow",percent);
            $playback.style.setProperty("width",percent + "%");
        }
    }
}
export class ControllerPlayerUI extends ControllerPlayerInfo{
    constructor(in$container){
        super(in$container);
        // 初始化UI
        this.initUI();
    }
    // UI
    initUI(){
        const $manager=this.$container.querySelector(".manager");
        const $bnPlay=$manager.querySelector(".btn.play");
        const $bnPause=$manager.querySelector(".btn.pause");
        const $bnNext=$manager.querySelector(".btn.next");
        const $bnPrev=$manager.querySelector(".btn.prev");
        const $bnStop=$manager.querySelector(".btn.stop");

        $bnPlay && $bnPlay.addEventListener("click",this.eBnPlay);
        $bnPause && $bnPause.addEventListener("click",this.eBnPause);
        $bnNext && $bnNext.addEventListener("click",this.eBnNext);
        $bnPrev && $bnPrev.addEventListener("click",this.eBnPrev);

        $bnStop && $bnStop.addEventListener("click",this.eBnRestNow);
    }
    // 从UI触发的普通播放按钮
    eBnPlay(e){
        document.ws && document.ws.command('requestPlay',[]);
    }
    // 从UI触发的普通暂停按钮
    eBnPause(e){
        document.ws && document.ws.command('requestPause',[]);
    }
    // 从UI触发的下一个按钮
    eBnNext(e){
        document.ws && document.ws.command('requestPlayNext',[]);
    }
    // 从UI触发的下一个按钮
    eBnPrev(e){
        document.ws && document.ws.command('requestPlayPrev',[]);
    }
    // 从UI触发的现在休息按钮
    eBnRestNow(e){
        document.ws && document.ws.command('restNow',[])
    }   
}
export class ControllerPlayerExtraPlay extends ControllerPlayerUI{
    get $playerOverlay(){return window.$playerOverlay};


    // 显示overlay
    showOverlay(){
        this.$playerOverlay.classList.add("show");
    }
    // 隐藏overlay
    hideOverlay(){
        this.$playerOverlay.classList.remove("show");
    }
    //播放控制
    load(objMedia){
        if(!super.load(objMedia))return false;
        // UI隐藏playerOverlay
        this.hideOverlay();        
    }
    // play的返回函数
    resPlay(res){
        const that=super.resPlay(res)
        // UI隐藏playerOverlay
        that.hideOverlay();
        return res;
    }
    openup(){
        super.openup();
        // UI隐藏playerOverlay
        this.hideOverlay();        
    }
    // UI
    initUI(){
        super.initUI();
        const $bnPlayExtra=this.$container.querySelector(".btn.playExtra");
        const $bnRestNow=this.$container.querySelector(".btn.restNow");
        $bnRestNow && $bnRestNow.addEventListener("click",this.eBnRestNow);
        $bnPlayExtra && $bnPlayExtra.addEventListener("click",this.eBnPlayExtra);
    }
    // 从UI触发的继续播放按钮
    eBnPlayExtra(e){
        document.ws && document.ws.command('requestPlayExtra',[]);
    }
}
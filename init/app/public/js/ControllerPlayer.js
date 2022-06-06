// 用于播放列表;
// import {ArrPlaylist,ObjVideo,ObjMedia,ObjCollection} from './playlist.js';

export class ControllerPlayer extends EventTarget{
    //与服务器同步频率
    timerInternalSync=false;

    nowVideo=false;
    // UI
    $player=false;

    dispatchEvent(event,detail){
        super.dispatchEvent(new CustomEvent(event,{detail}));
    }
    // STATUS_LIST
    // STATUS_VIDEO
    // STATUS_TIMER    
    // STATUS_RESTING
    constructor(in$player){
        super();
        this.$player=in$player;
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
    play(){
        const that=this;
        if(!this.$player.play)return false;
        // this.$player.controls = true;
        this.$player.play().then(res=>{
            console.log(`[ControllerPlayer]$player is played`)
        }).catch(e=>{
            let error=e.message;
            if(error!="play() failed because the user didn't interact with the document first.")console.error(`[ControllerPlayer]$player.play()错误：`,e.message)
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
                volume:$player.volume,
                src:$player.src.replace(window.location.origin,""),
            })
            // let j=JSON.stringify($player);// j={}
            // console.log(`[ControllerPlaylist]$player status update`,event);
        }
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

export class ControllerPlayerUI extends ControllerPlayer{
    $playerController=false;
    get $player(){return this.$playerController.querySelector("video")};
    get $playerOverlay(){return window.$playerOverlay};

    constructor(in$playerController){
        if(!in$playerController)debugger
        super(in$playerController.querySelector("video"));

        this.$playerController=in$playerController || window.videoElement.parentElement;
        // 添加播放器监听
        this.initPlayer(this.$player);
        this.addEventListener("STATUS_VIDEO",this.eVideo)
        // 初始化UI
        this.initUI();
    }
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
    play(){
        const that=this;
        if(!this.$player.play)return false;
        // this.$player.controls = true;
        this.$player.play().then(res=>{
            console.log(`[ControllerPlayer]$player is played`)
            // UI隐藏playerOverlay
            this.hideOverlay();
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
    openup(){
        super.openup();
        // UI隐藏playerOverlay
        this.hideOverlay();        
    }
    // UI
    initUI(){
        const $bnPlayExtra=this.$playerController.querySelector(".btn.playExtra");
        const $bnRestNow=this.$playerController.querySelector(".btn.restNow");
        $bnRestNow && $bnRestNow.addEventListener("click",this.eBnRestNow);
        $bnPlayExtra && $bnPlayExtra.addEventListener("click",this.eBnPlayExtra);
    }
    // 从UI触发的继续播放按钮
    eBnPlayExtra(e){
        document.ws && document.ws.command('requestPlayExtra',[]);
    }
    // 从UI触发的现在休息按钮
    eBnRestNow(e){
        document.ws && document.ws.command('restNow',[])
    }    
}
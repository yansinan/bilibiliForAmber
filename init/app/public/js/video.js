//<script type="module">
import {ControllerPlayerExtraPlay} from './ControllerPlayer.js';
import {WSPlayerClient,WSMediaCenter} from './WSPlayerClient.js';
// // 初始化——页面加载了
import {Sandglass} from '/public/js/Sandglass.js';

const MY_ID="amber";
// 用于与服务器通信：处理信息，发布命令
// 主要功能：播放器播放控制和反馈
class WSVideoPlayer extends WSMediaCenter{
    static initWebsocket(MY_ID){
        super.initWebsocket("video",MY_ID)
        return this;
    }

    // 主要功能：播放器播放控制和反馈
    static get $offcanvasSandglass(){return window.$offcanvasSandglass};
    static get bOffcanvasSandglass(){
        // 控制显示offcanvas
        return bootstrap.Offcanvas.getOrCreateInstance(this.$offcanvasSandglass);
    }
    // 覆盖父类，用新的ControllerPlayerExtraPlay
    static get controller(){
        const that=this;
        // 初始化一个播放列表
        if(!that.__controller){
            that.__controller=new ControllerPlayerExtraPlay(that.$playerController);
        }
        const controller=that.__controller
        // 给controller添加监听
        // that.__controller.addEventListener("STATUS_LIST",that.eStatusPlaylistChanged)
        controller && controller.addEventListener("STATUS_VIDEO",that.eStatusVideoChanged)
        // that.__controller.addEventListener("STATUS_TIMER",that.e)
        // that.__controller.addEventListener("STATUS_RESTING",that.e)
        // that.__controller.addEventListener("REQUEST_COMMAND",that.eRequestServerPlayer)

        return that.__controller
    };
    // 沙漏控制类
    __sandglass=false;
    static get sandglass(){
        if(!this.__sandglass){
            this.__sandglass=new Sandglass(document.querySelector(".containerSandglass"))
        }
        return this.__sandglass;
    }
    // 播放计时器
    static set timerPlay(v){
        super.timerPlay=v;
        // 任意时刻获取信息，发现计时结束，并且不是休息中，要让选择
        if(this.__timerPlay && this.__timerPlay.isEnded && (this.__timerResting && !this.__timerResting.isTiming) || !this.__timerResting){
            this.controller && this.controller.showOverlay();
        }else if(this.__timerResting && !this.__timerResting.isTiming){
            this.controller && this.controller.hideOverlay();
        }
    }
    // 休息计时器
    static set timerResting(v){
        super.timerResting=v;
        // 为了同步
        if((v && !v.isTiming) || !this.__timerResting){
            // 沙漏隐藏
            this.bOffcanvasSandglass && this.bOffcanvasSandglass.hide();            
        }else{
            if(this.sandglass)this.sandglass.start(v.timeTotalMillsec/1000,v.timePassed/1000)
            else debugger;
            this.bOffcanvasSandglass && !this.bOffcanvasSandglass._isShown && this.bOffcanvasSandglass.show();
        }
    }
    // // 播放到时间
    // static eTimerPlayEnded(e){
    //     const {selfStatic,timer}=super.eTimerPlayEnded(e);
    //     selfStatic.controller.showOverlay();
    //     return {selfStatic,timer};
    // }
    // // 休息计时器
    // static eTimerRestingStart(e){
    //     const {selfStatic,timer}=super.eTimerRestingStart(e);
    //     // 沙漏显示
    //     selfStatic.bOffcanvasSandglass.show();
    //     return {selfStatic,timer};        
    // }
    // static eTimerRestingEnded(e){
    //     const {selfStatic,timer}=super.eTimerRestingEnded(e);
    //     // 沙漏隐藏
    //     selfStatic.bOffcanvasSandglass.hide();
    //     return {selfStatic,timer};
    // }
    // 本地播放状态发生了变化:可能是播放器，或者，控制器
    // this==controller
    static eStatusVideoChanged(e){
        const that=WSVideoPlayer;
        let statusPlayer=e.detail;
        const event=e.detail.event;
        if(event!="timeupdate")console.log(`[eStatusVideoChanged]新状态:${event}`,statusPlayer)
        // // 单个视频播放结束
        // if(event=="ended"){
        //     // 考虑是否下一个
        //     that.command("setPlayerNext");
        // }
        // 同步事件到服务器
        that.event(event,statusPlayer);
        return event;
    }
}

document.ws=WSVideoPlayer.initWebsocket(MY_ID);
document.eBnPlayExtra=document.ws.controller.eBnPlayExtra;
document.eBnRestNow=document.ws.controller.eBnRestNow;

//</script>
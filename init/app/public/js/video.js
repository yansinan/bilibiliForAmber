//<script type="module">
import {ControllerPlayer} from './ControllerPlayer.js';
import {WSPlayerClient,WSMediaCenter} from './WSPlayerClient.js';
const MY_ID="amber";
// 用于与服务器通信：处理信息，发布命令
// 主要功能：播放器播放控制和反馈
class WSVideoPlayer extends WSMediaCenter{
    static initWebsocket(MY_ID){
        super.initWebsocket("video",MY_ID)
    }

    // 主要功能：播放器播放控制和反馈
    static get $player(){return window.videoElement};
    // 用于命令同步的控制器
    static __controller=false;//ControllerPlayer()
    static get controller(){
        const that=this;
        // 初始化一个播放列表
        if(!that.__controller){
            that.__controller=new ControllerPlayer(that.$player);
            // 给controller添加监听
            // that.__controller.addEventListener("STATUS_LIST",that.eStatusPlaylistChanged)
            that.__controller.addEventListener("STATUS_VIDEO",that.eStatusVideoChanged)
            // that.__controller.addEventListener("STATUS_TIMER",that.e)
            // that.__controller.addEventListener("STATUS_RESTING",that.e)
            // that.__controller.addEventListener("REQUEST_COMMAND",that.eRequestServerPlayer)
        }
        return that.__controller
    }; 

    // 本地播放状态发生了变化:可能是播放器，或者，控制器
    // this==controller
    static eStatusVideoChanged(e){
        const that=WSVideoPlayer;
        let statusPlayer=e.detail;
        const event=e.detail.event;
        console.log(`[eStatusVideoChanged]新状态:${event}`,statusPlayer)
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
nunjucks.configure('/public', { autoescape: true });
// 初始化
WSVideoPlayer.initWebsocket(MY_ID);

//</script>
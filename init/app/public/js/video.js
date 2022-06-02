//<script type="module">
import {ControllerPlaylist} from './ControllerPlaylist.js';
import {WSPlayerClient} from './WSPlayerClient.js';
const MY_ID="amber";

class WSVideoPlayer extends WSPlayerClient{
    static initWebsocket(MY_ID){
        super.initWebsocket("video",MY_ID)
        // 此二监听放此处才能在服务器初次发送status时接收到事件；
        this.addEventListener("UPDATE_PLAYLIST",this.eUpdatePlaylist)
        this.addEventListener("UPDATE_FAVORITES",this.eUpdateFavorites)

    }
    // 用于命令同步的控制器
    static controller=false; //ControllerPlaylist()
    // 播放器操作
    static get $player(){return window.videoElement};
    static eServerCreated(e){
        const that=this;
        const client=super.eServerCreated(e);

        return client;
    }
    static eManagerCreated(e){
        const client=super.eClientCreate(e);

        return client;
    }
    static set playlist(v){
        super.playlist=v;
        // this==WSVideoPlayer
        const that=this;
        // 初始化一个播放列表
        if(!that.controller){
            that.controller=new ControllerPlaylist(that.$player);
            that.controller.update(that.__playlist);
            // debugger;
            // 给controller添加监听
            that.controller.addEventListener("STATUS_LIST",that.eStatusPlaylistChanged)
            that.controller.addEventListener("STATUS_VIDEO",that.eStatusVideoChanged)
            // that.controller.addEventListener("STATUS_TIMER",that.e)
            // that.controller.addEventListener("STATUS_RESTING",that.e)
        }
    }
    // 播放列表更新
    // 注意：此函数中的this=WebSocketKeepAlive，不能用
    static eUpdatePlaylist(e){
        const that=WSVideoPlayer;
        setTimeout(()=>{
            that.controller.play();
            // debugger;
        },2000)

    }
    // 本地播放列表发生了变化
    static eStatusPlaylistChanged(e){

    }
    // 本地播放状态发生了变化:可能是播放器，或者，控制器
    static eStatusVideoChanged(e){
        let statusPlayer=e.detail;
        console.log(`[eStatusVideoChanged]新状态:`,statusPlayer)

    }
    // 收藏夹更新
    // 注意：此函数中的this=WebSocketKeepAlive，不能用
    static eUpdateFavorites(e){
        const that=WSVideoPlayer;
        // debugger;
    }
}
// 初始化
WSVideoPlayer.initWebsocket(MY_ID);

//</script>
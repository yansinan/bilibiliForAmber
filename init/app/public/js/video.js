//<script type="module">
import {ControllerPlayer} from './ControllerPlayer.js';
import {WSPlayerClient} from './WSPlayerClient.js';
const MY_ID="amber";
// 用于与服务器通信：处理信息，发布命令
class WSVideoPlayer extends WSPlayerClient{
    static initWebsocket(MY_ID){
        super.initWebsocket("video",MY_ID)
        // 此二监听放此处才能在服务器初次发送status时接收到事件；
        // this.addEventListener("UPDATE_PLAYLIST",this.eUpdatePlaylist)
        this.addEventListener("UPDATE_FAVORITES",this.eUpdateFavorites)
        // this.addEventListener("UPDATE_VIDEO",this.eUpdateVideo)
 
    }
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
        console.debug("[WSVideoPlayer]<playlist>{playlist.idxNow==}",that.__playlist.idxNow);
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
    static set objVideo(v){
        // this==WSVideoPlayer
        // 空播放器
        if(v.src){
            // 变成了了新视频
            if(!this.__objVideo || v.src!=this.__objVideo.src)this.controller.load(v);
        }else debugger;

        super.objVideo=v;
    }
    // // 播放列表更新
    // // 注意：此函数中的this=WebSocketKeepAlive，不能用
    // static eUpdatePlaylist(e){
    //     const that=WSVideoPlayer;
    // }
    // 本地播放列表发生了变化
    static eStatusPlaylistChanged(e){

    }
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
    // 收藏夹更新
    // 注意：此函数中的this=WebSocketKeepAlive，不能用
    static eUpdateFavorites(e){
        const that=WSVideoPlayer;
        // debugger;
    }
    // // 当前播放视频有变化
    // // this==WSKeepAliveClient
    // static eUpdateVideo(e){
    //     const objVideoNow=e.detail;
    //     // WSVideoPlayer有controller
    // }

    
}
nunjucks.configure('/public', { autoescape: true });
// 初始化
WSVideoPlayer.initWebsocket(MY_ID);

//</script>
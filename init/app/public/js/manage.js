//<script type="module">
import {WSKeepAliveClient,WSMsg,WSDuplexAliveClient} from './WSKeepAliveClient.js';
import {WSPlayerClient,WSMediaCenter} from './WSPlayerClient.js';
import {ControllerPlayerUI} from './ControllerPlayer.js';
//window.dictCameras=Camera.dictCameras;
const MY_ID="dr";
const MY_ROLE="parent";
// 用于与服务器通信：处理信息，发布命令
class WSVideoPlayTimeManager extends WSMediaCenter{
    static initWebsocket(MY_ID){
        super.initWebsocket(MY_ROLE,MY_ID);
        this.initUI();
        return this;
    }
    // 覆盖
    static get controller(){
        const that=this;
        // 初始化一个播放列表
        if(!that.__controller){
            that.__controller=new ControllerPlayerUI(that.$playerController);
            // 给controller添加监听
            // that.__controller.addEventListener("STATUS_LIST",that.eStatusPlaylistChanged)
            // that.__controller.addEventListener("STATUS_VIDEO",that.eStatusVideoChanged)
            // that.__controller.addEventListener("STATUS_TIMER",that.e)
            // that.__controller.addEventListener("STATUS_RESTING",that.e)
            // that.__controller.addEventListener("REQUEST_COMMAND",that.eRequestServerPlayer)
        }
        return that.__controller
    };
    // // // 播放列表更新
    static set playlist(v){
        super.playlist=v;
        // this==WSVideoPlayTimeManager
        const that=this;
        // 同步显示播放状态
        this.controller.syncPlayControl(this.__playlist);
        // 同步分段信息
        this.controller.syncSectionPlay(this.__playlist);
    }
    // 按钮功能
    static initUI(){
        const selfStatic=this;
        this.$bnRestNow=window.$bnRestNow;
        this.$bnReadyToPlay=window.$bnReadyToPlay;
        this.$bnRestNow.addEventListener("click",(e)=>{
            let time=e.target.parentElement.querySelector("input").value;
            selfStatic.command("restNow",[1000*time]);
        })
        this.$bnReadyToPlay.addEventListener("click",(e)=>{
            let time=e.target.parentElement.querySelector("input").value;
            selfStatic.command("readyToPlay",[1000*time]);
        })

    }
}
nunjucks.configure('/public', { autoescape: true });
// 初始化
document.ws=WSVideoPlayTimeManager.initWebsocket(MY_ID);





// 显示UI部分
window.$inputSearch.addEventListener("SEARCH_CHECKED_BVID",eCheckedBVID);
// 获取到可用的bvid，检索服务器
function eCheckedBVID(e){
    let bvid=e.detail.bvid;
    // WSVideoPlayTimeManager.command("getVideoList",[bvid])
    fetch(new Request(`/video/list/${bvid}?name=${WSVideoPlayTimeManager.id}&role=${WSVideoPlayTimeManager.role}`)).then(response => {
        return response.text();
    }).then(res => {
        // 在这个then里面我们能拿到最终的数据
        let objData=JSON.parse(res);
        if(objData.status==200){
            console.log("res::",objData);
            let domToAppend=document.createRange().createContextualFragment(objData.dom);
            // 替换dom
            let $serachResult=window.$serachResult;
            $serachResult.replaceChildren(domToAppend)
        }
    })
}

//</script>
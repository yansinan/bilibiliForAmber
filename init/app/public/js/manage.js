//<script type="module">
import {WSKeepAliveClient,WSMsg} from './WSKeepAliveClient.js';
//window.dictCameras=Camera.dictCameras;
const MY_ID="dr";
const MY_ROLE="parent";
class WSVideoPlayTimeManager extends WSKeepAliveClient{
    static initWebsocket(){
        super.initWebsocket(`ws://${window.location.host}`,MY_ROLE,MY_ID);
        const self=WSVideoPlayTimeManager;
        // 本客户端连接服务器成功
        self.addEventListener("WEBSOCKET_CONNECTED",(e)=>{
            // // 初次链接获取服务器上的播放列表
            // const jsonToSend=WSMsg.jsonTo(MY_ID,"video",{
            //     command:"getPlaylist",
            // })
            // if(ws.readyState==1)ws.send(jsonToSend);
        })
        // 有其他客户端接入
        self.addEventListener("CLIENT_CREATE",(e)=>{
            let client=e.detail.client;
            // 播放端
            if(client.role=="video"){
                debugger;
            }
            // 服务器端
            if(client.id=="server"){
                let {listClients,objPlaylist,listFavorites}=client.status;
                // 收到服务器返回的播放列表
                client.addEventListener("SERVER_RETURN_PLAYLIST",(e)=>{
                    const ws=self.ws;
                    // 服务器上的播放列表
                    let dataPlaylist=e.detail.data;
                    // debugger
                })
                client.addEventListener("SERVER_RETURN_FAVORITES",(e)=>{
                    const ws=self.ws;
                    // 服务器上的播放列表
                    let listFavorites=e.detail.data;
                    debugger
                })
            }

            // const $camera=new $Camera(camera);
            // $camera.addEventListener('CAMERA_IMAGE_CHANGE', (e)=>{
            //     window.lazyLoadInstance.update();
            // })
            // $camera.addEventListener('CAMERA_NOTICE', (e)=>{
            //     let msg=e.detail
            //     let bsToast = bootstrap.Toast.getOrCreateInstance(window.$bsToast)
            //     $bsToast.querySelector(".toast-body").innerHTML=msg;
            //     bsToast.show();
            // })
        })

    }

    // 给服务器发送指令
    static command(strFun,params=[]){
        const self=WSVideoPlayTimeManager;
        const ws=self.ws;
        const jsonToSend=WSMsg.jsonTo(self.id,"server",{
            command:strFun,
            params,
        })
        if(ws.readyState==1)ws.send(jsonToSend);
    }
    // 给服务器发送事件
    static event(strEvent,data={}){
        const self=WSVideoPlayTimeManager;
        const ws=self.ws;
        data.event=strEvent || data.event;
        const jsonToSend=WSMsg.jsonTo(self.id,"server",data,data.event);
        if(ws.readyState==1)ws.send(jsonToSend);
    }
}
// 初始化
WSVideoPlayTimeManager.initWebsocket();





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
// 点击专辑封面展开
let $listCollection=document.querySelectorAll(".collection");
$listCollection.forEach(v=>{
    v.addEventListener("click",(e)=>{
        let $collection=e.currentTarget;
        let $ulVideos=$collection.querySelector(".list.videos.cover");
        $ulVideos.classList.toggle("show");
    })
})
//</script>
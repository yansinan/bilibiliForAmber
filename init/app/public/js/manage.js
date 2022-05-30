//<script type="module">
import {WSKeepAliveClient,WSMsg} from './WSKeepAliveClient.js';
//window.dictCameras=Camera.dictCameras;
const MY_ID="dr";
const MY_ROLE="parent";
// 本客服端连接服务器成功
WSKeepAliveClient.initWebsocket(`ws://${window.location.host}`,MY_ROLE,MY_ID);
WSKeepAliveClient.addEventListener("WEBSOCKET_CONNECTED",(e)=>{
    const ws=WSKeepAliveClient.ws;
    // 初次链接获取服务器上的播放列表
    const jsonToSend=WSMsg.jsonTo(MY_ID,"video",{
        command:"getPlaylist",
    })
    if(ws.readyState==1)ws.send(jsonToSend);
})

// 收到服务器返回的播放列表
WSKeepAliveClient.addEventListener("SERVER_RETURN_PLAYLIST",(e)=>{
    const ws=WSKeepAliveClient.ws;
    // 服务器上的播放列表
    let dataPlaylist=e.detail.data;
    debugger
})
// 有其他客户端接入
WSKeepAliveClient.addEventListener("CLIENT_CREATE",(e)=>{
    let client=e.detail.client;
    // debugger;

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
//</script>
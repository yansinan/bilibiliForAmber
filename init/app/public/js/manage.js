//<script type="module">
import {WSKeepAliveClient,WSMsg} from './WSKeepAliveClient.js';
//window.dictCameras=Camera.dictCameras;
WSKeepAliveClient.initWebsocket(`ws://${window.location.host}`,"parent","dr");

WSKeepAliveClient.addEventListener("CLIENT_CREATE",(e)=>{
    let client=e.detail.client;
    debugger;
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
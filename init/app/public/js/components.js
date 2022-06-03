// 点击专辑封面展开
let $listCollection=document.querySelectorAll(".collection.collapsable");
$listCollection.forEach(v=>{
    v.addEventListener("click",(e)=>{
        let $collection=e.currentTarget;
        let $ulVideos=$collection.querySelector(".list.videos.cover");
        $ulVideos.classList.toggle("show");
    })
})

document.eClickPlayCollection=function (bvid){
    document.ws && document.ws.command("getCollection",[bvid]);
}
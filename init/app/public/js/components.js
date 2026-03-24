// 设置nunjucks
nunjucks.configure('/public', { autoescape: true });

// 点击专辑封面展开
let $listCollection=document.querySelectorAll(".collection.collapsable");
$listCollection.forEach(v=>{
    v.addEventListener("click",(e)=>{
        let $collection=e.currentTarget;
        let $ulVideos=$collection.querySelector(".list.videos.cover");
        $ulVideos.classList.toggle("show");
    })
})

// Collection.nj
// 点击播放专辑
document.eClickPlayCollection=function(bvid){
    document.ws && document.ws.command("getCollection",[bvid]);
}

// ListVideos.nj
// 点击播放视频
document.eClickVideo = function(href){
    // {# 播放器跳转 #}
    // window.location=href;
    document.ws && document.ws.command("getCollection",[bvid]);
}

const Service = require('egg').Service;

class UserService extends Service {
    bvidFromURL(searchInput){
        // `https://api.bilibili.com/x/web-interface/view?bvid=${bvid}`
        // 输入的b站链接
        const str = searchInput || "https://www.bilibili.com/video/BV1rh411Z7HR?spm_id_from=333.337.search-card.all.click"
        const step1 = str.substring(str.indexOf('/video') + 7) // 去掉头
        bvid = /.*\?/g.exec(step1).toString().replace('?', '') || step1 // 提取id
        return bvid;
    }
    // 视频信息api
    async video(bvid){
        
        let res={
          status:false,
          msg:"service.bilibili错误",
          data:false,
        };
        try{
          res=await this.proxy(`https://api.bilibili.com/x/web-interface/view?bvid=${bvid}`);
        }catch(e){
          throw new Error(e.message);
        }
        if(!res.status || !res.data || res.status!=200)throw new Error(res.msg);
        // debugger
        let resJson=res.data;
        // 读取数据
        let objVideo={};
        objVideo.listData = resJson.data
        objVideo.curData = {}
        objVideo.curData.cover = resJson.data.pic
        objVideo.curData.view = resJson.data.stat.view
        objVideo.curData.title = resJson.data.title
        objVideo.curData.pubTime = resJson.data.ctime
        objVideo.curData.evaluate = resJson.data.desc
        objVideo.ids = {}
        objVideo.ids.aid = resJson.data.aid
        objVideo.ids.bvid = resJson.data.bvid
        objVideo.ids.cid = resJson.data.cid
        // 根据选段读取
        objVideo.ids.mid = resJson.data.owner.mid
        objVideo.stat = {}
        objVideo.stat.like = resJson.data.stat.like
        objVideo.curData.view = `已观看${resJson.data.stat.view}次`
        objVideo.stat.coin = resJson.data.stat.coin
        objVideo.stat.follow = resJson.data.stat.favorite
        objVideo.stat.share = resJson.data.stat.share

        return objVideo;
    }

    // 播放视频
    async play(objVideo,page=0,quality=64){
        const ctx = this.ctx;

        // const url = objVideo.videoType === 'video' ? 'https://api.bilibili.com/x/player/playurl' : 'https://api.bilibili.com/pgc/player/web/playurl'
        const apiURL='https://api.bilibili.com/x/player/playurl';
        // const quality="64";//64,32,16
        // apiURL:`${encodeURIComponent(apiURL)}`,
        // 根据选段播放;
        let cid=objVideo.ids.cid
        if(page>=1 && objVideo.listData && objVideo.listData.pages && objVideo.listData.pages[page-1].cid){
            cid=objVideo.listData.pages[page-1].cid;
            console.log("[service.bilibili.play]播放选片：",page,"\n",objVideo.ids.cid,"=>",cid);
        }
        let params=`avid=${objVideo.ids.aid}&cid=${cid}&otype=json&qn=${quality}&fnval=0`;//encodeURIComponent(`avid=${objVideo.ids.aid}&cid=${objVideo.ids.cid}&otype=json&qn=${quality}&fnval=0`)

        let urlBilibili=`${apiURL}?${params}`;
        console.log("[service.bilibili.play]请求流地址：",urlBilibili);
        let resJson={
            status:false,
            data:false,
        }
        try{
            let res=await ctx.curl(urlBilibili);
            if(res.status==200){
                // 获取的html信息
                resJson.status=res.status;
                let strData=res.data.toString() || res.data.data || res.data.result;
                let objData=JSON.parse(strData);
                if(!strData || !objData)new Error("服务器返回:status:"+res.status+","+res.data.toString());
                if(objData && objData.code!=0)new Error("服务器返回:status:"+res.status+",code:"+objData.code+"\n"+res.data.toString());
                resJson.data=objData;
            }else{
                throw new Error("服务器返回:status:"+res.status+","+res.data.toString());
                debugger;
            }
        }catch(e){
            debugger;
            return {
                status:res.status,
                msg:e.message,
                data:false,
            }
        }
        return resJson;
    }

    // 代理接口增加Referer后发送给bilibili
    async proxy(proxyUrl) {
        const ctx = this.ctx;
        const {
            // url: proxyUrl,
            headers = {}
        } = ctx.query
        proxyUrl=proxyUrl || ctx.query.url
        // url格式化
        let url = ''
        if (proxyUrl.indexOf('http') === -1) { // 自动补全https
            url = 'https://' + proxyUrl
        } else if (proxyUrl.indexOf('https') === -1 && proxyUrl.indexOf('http') > -1) { // 转换http为https
            url = proxyUrl.replace('http', 'https')
        } else {
            url = proxyUrl
        }    
        console.log('proxy', url)
        try{
            let res=await ctx.curl(url,{
                headers: Object.assign(headers, {
                    'Accept': ctx.header['accept'],
                    'Accept-Encoding': ctx.header['accept-encoding'],
                    'Referer': 'https://www.bilibili.com/'
                })
            });
            // res:{
            //     status,
            //     headers,
            //     res,
            //     data,
            // }
            if(res.status==200){
                // 获取的html信息
                let resHTML=res.data.toString();
                return {
                    status:res.status,
                    headers:res.headers,
                    data:JSON.parse(resHTML),
                }
            }else{
                throw new Error("服务器返回:status:"+res.status+","+res.data.toString());
                debugger;
            }
        }catch(e){
            debugger;
            return {
                status:res.status,
                headers:res.headers,
                msg:e.message,
                data:false,
            }
        }
    }
}
module.exports = UserService;
'use strict';

const Controller = require('egg').Controller;

class HomeController extends Controller {
  async proxy(){
    const {ctx}=this;
    // let proxyUrl="https://www.bilibili.com/video/BV1rh411Z7HR?spm_id_from=333.337.search-card.all.click";
    const {
      url: proxyUrl,
      headers = {}
    } = ctx.query
    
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

    let res=await ctx.curl(url,{
      headers: Object.assign(headers, {
        'Accept': ctx.header['accept'],
        'Accept-Encoding': ctx.header['accept-encoding'],
        'Referer': 'https://www.bilibili.com/'
      })
    });
    // 获取的html信息
    // let resHTML=res.res.data.toString();
    this.ctx.set(res.headers);
    // ctx.headers=res.headers;
    ctx.body = res.data;

  }
//   async test() {
//     const ctx = this.ctx;
//     let headers=ctx.headers;
//     // 视频id
//     let bvid="BV1rh411Z7HR";
//     // 视频下载接口
//     let apiVideo="https://api.bilibili.com/x/player/playurl";
//     // 视频下载参数拼接
//     params=`${encodeURIComponent(`avid=${this.ids.aid}&cid=${this.ids.cid}&otype=json&qn=${q}&fnval=0`)}`
//     const result = await ctx.curl(url, {
//       streaming: true,
//       headers: Object.assign(headers, {
//         'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:98.0) Gecko/20100101 Firefox/98.0',
//         'Accept-Encoding': 'gzip, deflate, br',
//         'Referer': `https://www.bilibili.com/video/${bvid}`,
//         'Range': `bytes=0-${resData.durl[0].size}`,
//         'Origin': 'https://www.bilibili.com',
//       })
//     });
//     ctx.set(result.headers);

//     ctx.set({
//       'Accept-Ranges': 'bytes',
//       'Content-Type': 'application/octet-stream',
//       'Content-Length': resData.durl[0].size,
//       'Content-disposition': `attachment; filename=${bvid}.${ext.toLowerCase()}`
//     })
//     // result.res is stream
//     ctx.body = result.res;
//   }
  // 获取要播放视频的播放链接及信息(bvid,片段编号(from 1))
  async playInfo(bvid,p,quality){
    const {ctx}=this;
    bvid=bvid || ctx.params.bvid;
    p=p || ctx.query.p;
    quality=quality || ctx.query.qn; //分辨率，低分辨率可能是mp4?
    if(!bvid)debugger;  //如果没有vbid处理
    if(!p)p=0;  //选段信息;
    
    // 获取视频信息
    let objVideo=await this.service.bilibili.video(bvid);

    // 根据视频信息，获取播放地址
    let resPlay=await this.service.bilibili.play(objVideo,p,quality);

    // 使用数据
    let resData=resPlay.data && resPlay.data.data ? resPlay.data.data : false;
    // TODO：错误处理
    if(!resData || !resData.durl)debugger;
  
    // 媒体类型
    let ext = resData.type || /[A-Za-z]*/g.exec(resData.format).toString();
    ext = ext=="mp"?"mp4":ext;
    console.log("[controller.api.playInfo]媒体类型：",ext,resData)
    resData.ext=ext;

    return {
      bvid,p,resData,
    };
  }
  // 下载视频:传入bvid,p
  async download(){
    const {ctx}=this;
    // 提取并从b站获得流地址
    const {
      bvid,p,resData,
    }=await this.playInfo();

    // this.service.files.downloadTo(resData.durl[0].url,"/videos/")
    // 要下载的视频链接
    let urlToDownload=resData.durl[0].url;//"https://flvplayer.js.org/assets/video/weathering-with-you.flv";//"https://www.baidu.com/img/PCtm_d9c8750bed0b3c7d089fa7d55720d6cf.png";//
    
    let urlFile=`/videos/${bvid}/${p}.flv`;//"videos/test.png";//"/videos/testDownload.flv";
    // 上传当前文件本身用于测试
    let pathFile=this.service.files.checkFolderSync(urlFile)
    const fs = require('fs')
    const fileWriteStream = fs.createWriteStream(pathFile);

    const resDownload = await ctx.curl(urlToDownload, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:98.0) Gecko/20100101 Firefox/98.0',
        'Accept-Encoding': 'gzip, deflate, br',
        'Referer': `https://www.bilibili.com/video/${bvid}`,
        'Range': `bytes=0-${resData.durl[0].size}`,
        'Origin': 'https://www.bilibili.com',
      },
      // streaming:true,
      writeStream:fileWriteStream,
    })

    // debugger;
    // let resSave=this.service.files.saveBinary(urlFile,resDownload.data);
    this.ctx.body="ok";//JSON.stringify(resDownload);
  }
  // 播放视频流:传入bvid,p
  async video(){
    const {ctx}=this;
    // let {bvid}=ctx.params;
    // if(!bvid)debugger;  //如果没有vbid处理
    // const {p}=ctx.query;
    // if(!p)p=0;  //选段信息;
    // 提取并从b站获得流地址
    const {
      bvid,p,resData,
    }=await this.playInfo();
    // // 后台下载
    // ctx.runInBackground(async () => {
    //   try{
    //       // 这里面的异常都会统统被 Backgroud 捕获掉，并打印错误日志
    //       res = await this.cacheJSON(pathFile,objCallBack,false,false);
    //       // console.info("service.uploadFiles.cacheJSON 事后更新",strFile);
    //   }catch(err){
    //       debugger;
    //       that.logger.error("service.uploadFiles.cacheJSON 事后更新失败；清除所有缓存",strFile);
    //       ctx.helper.setMemoryCache(strFile, false, 0);
    //       // 文件是否存在;
    //       if (fs.existsSync(pathFile)) {
    //           fs.unlinkSync(pathFile);
    //       }
    //       throw err;
    //   }
    // });
    try{
      // 从bilibili获取视频
      const body = await ctx.curl(resData.durl[0].url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:98.0) Gecko/20100101 Firefox/98.0',
          'Accept-Encoding': 'gzip, deflate, br',
          'Referer': `https://www.bilibili.com/video/${bvid}`,
          // 'range': `bytes=0-${resData.durl[0].size}`,
          "range":ctx.headers.range, //为了适配ios播放器，请求必须对应：https://www.zhihu.com/question/41818719
          'Origin': 'https://www.bilibili.com',
        },
        streaming: true,
      })
      // if(ctx.headers.range=="bytes=0-1")body.headers["content-range"]=`bytes=0-1/${resData.durl[0].size}`
      // const bodyPipe = body.pipe(passThrough())
      // ctx.req.on('close', () => {
      //   body.response.destroy()
      //   console.log('中断下载')
      // })
      // ctx.body = bodyPipe

      // 设置返回头
      let headers={
        'Accept-Ranges': 'bytes',
        'Content-Type': 'application/octet-stream',
        'Content-Length': resData.durl[0].size,
        'Content-disposition': `attachment; filename=${bvid}.${resData.ext.toLowerCase()}`,
        //"Content-Range": `bytes 0-1/${resData.durl[0].size}`,
      }
      ctx.set(Object.assign(headers,body.headers));
      // result.res is stream
      ctx.body = body.res;


      // TODO 浏览器取消保存仍在下载
      // ctx.body = fs.createReadStream(path.join(path.resolve(), 'download/1647947629838.mp4')).pipe(passThrough());
    }catch(e){
      console.error(e);
      debugger
    }
  }


}

module.exports = HomeController;

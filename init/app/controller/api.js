'use strict';

const Controller = require('egg').Controller;

class HomeController extends Controller {
  async proxy(){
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
    let resHTML=res.res.data.toString();
    ctx.body = resHTML;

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

  // 视频信息:传入bvid
  async video(){
    const {ctx}=this;
    let {bvid}=ctx.params;
    if(!bvid)debugger;  //如果没有vbid处理
    // 获取视频信息
    let objVideo=await this.service.bilibili.video(bvid);

    // 根据视频信息，获取播放地址
    let resJson=await this.service.bilibili.play(objVideo);

    // 使用数据
    let resData=resJson.data && resJson.data.data ? resJson.data.data : false;
    // TODO：错误处理
    if(!resData || !resData.durl)debugger;

    // 媒体类型
    const ext = resData.type || /[A-Za-z]*/g.exec(resData.format).toString();
    console.log("媒体类型：",ext,resData)
    
    // 从bilibili获取视频
    const body = await ctx.curl(resData.durl[0].url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:98.0) Gecko/20100101 Firefox/98.0',
        'Accept-Encoding': 'gzip, deflate, br',
        'Referer': `https://www.bilibili.com/video/${bvid}`,
        'Range': `bytes=0-${resData.durl[0].size}`,
        'Origin': 'https://www.bilibili.com',
      },
      streaming: true,
    })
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
      'Content-disposition': `attachment; filename=${bvid}.${ext.toLowerCase()}`
    }
    ctx.set(Object.assign(headers,body.headers));
    // result.res is stream
    ctx.body = body.res;


    // TODO 浏览器取消保存仍在下载
    // ctx.body = fs.createReadStream(path.join(path.resolve(), 'download/1647947629838.mp4')).pipe(passThrough());
  }

    //添加视频：传入bvid？或者链接？获取专辑？
    async add(){
        const {ctx}=this;
        let {bvid}=ctx.params;
        if(!bvid)debugger;  //如果没有vbid处理
        // 获取视频信息
        let objVideo=await this.service.bilibili.video(bvid);
        debugger;
    }
}

module.exports = HomeController;

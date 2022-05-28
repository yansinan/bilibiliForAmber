/*
 * @Author: dr 
 * @Date: 2021-01-26 
 * @Last Modified by: mikey.zhaopeng
 * @Last Modified time: 2022-05-28 02:17:51
 */

'use strict';
const Service = require('egg').Service;
// const Model_NAME=__filename.slice(__dirname.length + 1, -3);

// const awaitWriteStream = require('await-stream-ready').write
// const sendToWormhole = require('stream-wormhole')
const fs = require('fs')
const path = require('path')

class ServicePlugin extends Service {
    //网络下载文件,return=>{status:"200",data,message:"下载成功:"+url}
    async download(url){
        return new Promise((resolve,reject)=>{
            // let resDownload=await Axios.get(resInfoSong.urlAudio,{ params:ctx.query,responseType: 'arraybuffer'});
            http.get(url,(res)=>{
                let data="";
                res.setEncoding("binary");
                res.on("data",chunk=>{
                    data+=chunk;
                })
                res.on("end",()=>{
                    resolve({status:"200",data,message:"下载成功:"+url})
                })
            })
        })
    }
    // 下载后保存到本地;urlFile是不带/static/的相对静态路径
    async downloadTo(url,urlFile){
        // 保存mp3到本地
        let resDownload=await this.download(url);
        if(resDownload.status==200){
            let resSave=await this.saveBinary(urlFile,resDownload.data);//  /app/upload/songs/idSong.mp3
            resURLSong.urlSong=resSave.url;
        }else throw new Error("download出错,urlSongNCM:"+urlSongNCM)       
        
    }
    // 删除单个文件
    // async delete(inPayload) {
    //     const {
    //         ctx,
    //         app
    //     } = this;            
    //     // if (!checkCurrentId(ids)) {
    //     //     throw new Error(ctx.__("validate_error_params"));
    //     // } else {
    //     //     ids = ids.split(',');
    //     // }
    //     let payload=inPayload || ctx.request.body || ctx.query || {} ;
    //     let urlFile=payload.url;
    //     //存放路径
    //     let options = !_.isEmpty(app.config.doraUploadFile.uploadFileFormat) ? app.config.doraUploadFile.uploadFileFormat : {};
    //     const publicDir = options.upload_path || (process.cwd() + '/app/public');
    //     let res={
    //         status:"fail",
    //         message:"",
    //         data:payload,
    //     }
    //     if(urlFile){
    //         res.urlFile=urlFile;
    //         // 文件本地路径：
    //         let pathFile=urlFile.split(`${app.config.static.prefix}/`);//${app.config.server_path}
    //         pathFile=`${publicDir}/`+pathFile[1];
    //         res.pathFile=pathFile;
    //         // 文件是否存在;
    //         if (!fs.existsSync(pathFile)) {
    //             res.status="fail:no-exist";
    //             res.message="no-exist:"+pathFile;
    //             return res;
    //         }
    //         fs.unlinkSync(pathFile);
    //         res.status="success";
    //         return res;
    //     }
    //     res.status="fail:no-url";
    //     res.message="no-url:"+ JSON.stringify(payload)
    //     return res;
    // }

    // 遍历文件
    // listUrlImg(){
    //     const {
    //         ctx,
    //         app
    //     } = this;            
    //     //存放路径
    //     // let options = !_.isEmpty(app.config.doraUploadFile.uploadFileFormat) ? app.config.doraUploadFile.uploadFileFormat : {};
    //     // const root = options.upload_path || (process.cwd() + '/app/public/upload/images');
    //     const root = (process.cwd() + '/app/public/upload/images');

    //     let listFilePathTree=[];
    //     listFilePathTree=getListFile(root,listFilePathTree);
    //     function getListFile(dir,list){
    //         var arr = fs.readdirSync(dir);
    //         arr.forEach(function(item){
    //             var fullpath = path.join(dir,item);
    //             var stats = fs.statSync(fullpath);
    //             if(stats.isDirectory()){
    //                 getListFile(fullpath,list);
    //             }else{
    //                 let urlRoot=`${app.config.static.prefix}/upload/images`;//${app.config.server_path}
    //                 list.push(fullpath.replace(root,urlRoot));
    //             }
    //         });
    //         return list;
    //     }
    //     return listFilePathTree;
    // }
    //缓存json数据
    // async cacheJSON(pathFile,objCallBack,isLocalFirst=true,isUpdateAfter=true){
    //     const {
    //         ctx,
    //         app
    //     } = this; 
    //     let that=this;
    //     // const console=this.logger;
    //     const folder=path.dirname(pathFile);
    //     const strFile=path.basename(pathFile);
    //     if (!fs.existsSync(folder)) fs.mkdirSync(folder,{recursive: true});
    //     let data=false;
    //     let res = false;
    //     // 强制更新
    //     if(isLocalFirst){
    //         // 优先用内存缓存
    //         data = app.cache.get(strFile);
    //         if(!_.isEmpty(data)){
    //             //data=JSON.parse(data);
    //             // console.info("缓存from:memory:",strFile);
    //         }else if (fs.existsSync(pathFile)) {
    //             // 同步读取:TODO错误处理
    //             data = JSON.parse(fs.readFileSync(pathFile, 'utf-8'));
    //             // console.info("缓存from:file:",strFile);
    //         }
    //     }
    //     if((!isLocalFirst || _.isEmpty(data))){// 如果强制更新，或者没有缓存，或者强制后更新
    //         try{
    //             data=await objCallBack.fun.call(objCallBack.tar || this,...(objCallBack.params || []));//:TODO错误处理
    //         }catch(err){
    //             that.logger.error("service.uploadFiles.cacheJSON 执行指定的objCallBack.fun失败",err.message);
    //             throw err;
    //         }
    //         ctx.runInBackground(async () => {
    //             let jsonData=JSON.stringify(data);
    //             // 写入内存缓存
    //             ctx.helper.setMemoryCache(strFile, data, 1000 * 60 * 60 * 24);
    //             // 写入缓存目录:TODO错误处理
    //             res = fs.writeFileSync(pathFile, jsonData);
    //             // console.info("service.uploadFiles.cacheJSON 延迟缓存memory&file完成",strFile);
    //         });
    //     }
    //     if(isUpdateAfter){
    //         ctx.runInBackground(async () => {
    //             try{
    //                 // 这里面的异常都会统统被 Backgroud 捕获掉，并打印错误日志
    //                 res = await this.cacheJSON(pathFile,objCallBack,false,false);
    //                 // console.info("service.uploadFiles.cacheJSON 事后更新",strFile);
    //             }catch(err){
    //                 debugger;
    //                 that.logger.error("service.uploadFiles.cacheJSON 事后更新失败；清除所有缓存",strFile);
    //                 ctx.helper.setMemoryCache(strFile, false, 0);
    //                 // 文件是否存在;
    //                 if (fs.existsSync(pathFile)) {
    //                     fs.unlinkSync(pathFile);
    //                 }
    //                 throw err;
    //             }
    //         });
    //         //new Promise((resolve,reject)=>{
    //         //    return this.cacheJSON(pathFile,objCallBack,false,false);
    //         //}).then(res=>{
    //         //    console.info("service.uploadFiles.cacheJSON 事后更新",res);
    //         //})
    //     }
    //     return data || res;
    // }
    // 保存二进制文件:return=>{pathFile:服务器绝对路径,url:访问的相对}
    async saveBinary(urlFile,data){
        let pathFile=this.joinPublic(urlFile)
        let folder=path.dirname(pathFile);
        if (!fs.existsSync(folder)) {
            fs.mkdirSync(folder,{recursive: true});
        }
        // 写入缓存目录:TODO错误处理
        let res = fs.writeFileSync(pathFile, data ,"binary");
        res=res || {};
        res.pathFile=pathFile;
        res.url=app.config.static.prefix+urlFile;
        return res;  
    }
    // 检查文件或文件夹，无论是否存在都创建文件夹，返回服务器绝对路径
    checkFolderSync(urlFile){
        const console=this.logger;
        const {
            ctx,
            app
        } = this;   
        let pathFile=this.joinPublic(urlFile)
        let folder=path.dirname(pathFile);
        if (!fs.existsSync(folder)) {
            fs.mkdirSync(folder,{recursive: true});
        }
        return pathFile;//`${app.config.static}/${uploadForder}/${nameServerFile}`;
    }
    // 检查文件，无论是否存在都创建文件夹
    existsSync(urlFile){
        const console=this.logger;
        const {
            ctx,
            app
        } = this;   
        let pathFile=this.joinPublic(urlFile)
        let folder=path.dirname(pathFile);
        if (!fs.existsSync(folder)) {
            fs.mkdirSync(folder,{recursive: true});
        }
        if(fs.existsSync(pathFile))return path.join(app.config.static.prefix,urlFile)//`${app.config.static}/${uploadForder}/${nameServerFile}`;
        else return false;
    }
    joinPublic(...params){return path.join(this.publicDir,...params)}
    get publicDir(){return (process.cwd() + '/app/public');}
}

module.exports = ServicePlugin;

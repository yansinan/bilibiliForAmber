const fs = require('fs')
const path = require('path')

module.exports = {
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
        res.url=this.config.static.prefix+urlFile;
        return res;  
    },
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
    },
    // 检查文件，无论是否存在都创建文件夹
    // example:urlFile="/cache/xxx.json"
    existsSync(urlFile){
        const console=this.logger;
        let pathFile=this.joinPublic(urlFile)
        let folder=path.dirname(pathFile);
        const objPath=this.checkPathSync(urlFile);
        if(objPath.isFileExist)return objPath.url//`${app.config.static}/${uploadForder}/${nameServerFile}`;
        else return false;
    },
    // 检查文件，无论是否存在都创建文件夹
    // example:urlFile="/cache/xxx.json"
    // 返回：{url,path} || false
    checkPathSync(pathRelativeToPublic){
        // let url=this.existsSync(pathRelativeToPublic);
        let pathFile=this.joinPublic(pathRelativeToPublic)
        let folder=path.dirname(pathFile);
        let url=path.join(this.config.static.prefix,pathRelativeToPublic);
        let isFolderExist=fs.existsSync(folder);
        if (!isFolderExist) {
            fs.mkdirSync(folder,{recursive: true});
        }
        let isFileExist=fs.existsSync(pathFile);
        return{
            url:url,
            pathFile:pathFile,
            pathFolder:folder,
            isFileExist,
            isFolderExist,
        }
    },
    joinPublic(...params){return path.join(this.publicDir,...params)},
    get publicDir(){return (process.cwd() + '/app/public');},

};
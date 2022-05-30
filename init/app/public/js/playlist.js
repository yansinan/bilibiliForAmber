/*
 * @Author: dr 
 * @Date: 2022-05-30 05:53:48 
 * @Last Modified by: dr
 * @Last Modified time: 2022-05-30 07:11:34
 */

class ObjView{
    src="";
    title="";
    poster="";
    link="";
    timePlayback=false;
    volume=1;//0-1
    played=false;
    isNow=false;

    eChangePlayStatus(e){
        
    }

}

class ArrPlaylist extends Array{
    id=false;
    name="";
	
	findByName(inName){

    }
	findBySrc(inSrc){

    }
	prev(){

    }
	next(){

    }
    constructor(id){
        this.id=id;
        // 检查服务器是否有文件记录
        // pageData.navigation = await this.service.uploadFiles.cacheJSON(`${(process.cwd() + '/app/public')}/cache/objNavigation.json`,{tar:this,fun:ctx.helper.reqJsonData, params:['contentCategory/getList', payload] },true,isUpdateAfter);

    }
	get now(){ return false; }
	
	get isSingle(){}
	get isLoop(){}
    get isRandom(){}
    get json(){return JSON.stringify(this)}
}

module.exports = {ArrPlaylist,ObjView};
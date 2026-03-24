// 用于播放列表;
// import {ArrPlaylist,ObjVideo,ObjMedia,ObjCollection} from './playlist.js';

import { getObjDuration,getDuration,toMilliseconds } from "./Timer.js";

export class ControllerPlayer extends EventTarget{

    //与服务器同步频率
    timerInternalSync=false;

    nowVideo=false;
    // UI
    $container=false;
    get $player(){return this.$container.querySelector("video")};
    // $player=false;
    // 用于比较用户是否激活播放器，此时显示(css)播放控制按钮
    __userActived=false;
    get userActived(){return this.userActived;}
    set userActived(v){this.__userActived=v;}
    dispatchEvent(event,detail){
        super.dispatchEvent(new CustomEvent(event,{detail}));
    }
    // STATUS_LIST
    // STATUS_VIDEO
    // STATUS_TIMER    
    // STATUS_RESTING
    constructor(in$container){
        if(!in$container)debugger
        super();
        this.$container=in$container || document.querySelector("video").parentElement;
        // 添加播放器监听
        this.initPlayer(this.$player);
    }
    //播放列表管理
    // clean(){}
    // addByCollection(){}
    // add(listVideos){}
    // del(listVideos){}

    // swap(){}
    
    // prev(){}
    // next(){
    //     // 判断是否符合更换的条件

    //     // 查找playlist
    //     let videoNext=this.playlist.next
    //     if(videoNext){
    //         // 加载下一个src&load
    //         this.load(videoNext)
    //         // play            
    //     }else debugger;

    // }
    //播放控制
    load(objMedia){
        if(!objMedia)debugger
        if(this.$player.load){
            // this.$player.src=objMedia.src;
            // 改用source 为了兼容safari
            this.$player.querySelector("source").setAttribute('src', objMedia.src);
            this.$player.load();
            // this.$player.controls = false;
            this.$player.controls = true;
            this.$player.autoplay=objMedia.autoplay;

            return true;
        }
        return false
    }
    // play的返回函数
    resPlay(res){
        console.log(`[ControllerPlayer]$player is played`,res)
        //如果成功播放
        this.userActived=res;
        return this;
    }
    play(){
        const that=this;
        if(!this.$player.play || !this.$player.paused)return false;
        // this.$player.controls = true;
        let promise=this.$player.play()
        if (promise !== undefined) {
            promise.then(res=>{
                return true;//为了标记播放器已激活
            }).catch(error => {
                // Auto-play was prevented
                // Show a UI element to let the user manually start playback
                console.warn("Show a UI element to let the user manually start playback")
                return false;
            }).then(res=>{
                if(res)that.resPlay(res);
            }).catch(e=>{
                let error=e.message;
                if(error!="play() failed because the user didn't interact with the document first."){
                    console.error(`[ControllerPlayer]$player.play()错误：`,e.message);
                    that.$player
                    debugger;
                }
                else that.pause();
            })
        }
        // this.$player.play().then(res=>{
        //     that.resPlay(res);
        // }).catch(e=>{
        //     let error=e.message;
        //     if(error!="play() failed because the user didn't interact with the document first."){
        //         console.error(`[ControllerPlayer]$player.play()错误：`,e.message);
        //         that.$player
        //         debugger;
        //     }
        //     else that.pause();
        // })
    }
    pause(){
        if(!this.$player.pause)return false;
        this.$player.pause && this.$player.pause();
        return true;
    }
    get controls(){return this.$player && this.$player.controls};
    set controls(isEnable){
        // 不重复设置;
        if(this.controls===isEnable)return;
        if(!this.$player){
            throw new Error("没有$player或$player.controls")
        }
        this.$player.controls = isEnable;
    }
    // 关机不可操作
    shutdown(){
        if(!this.$player || !this.$player.pause)return false;//throw new Error("没有$player或$player.pause()");
        this.pause();
        this.controls=false;
    }
    openup(){
        this.controls=true;
    }

    // 给player添加监听
    initPlayer($p){
        const that=this;
        $p.addEventListener("playing",dispatchStatusPlayer); //当播放准备开始时(之前被暂停或者由于数据缺乏被暂缓)被触发
        $p.addEventListener("play",dispatchStatusPlayer);//当 paused 属性由 true 转换为 false 时触发 play 事件，事件触发原因一般为 play() 方法调用，或者 autoplay 标签设置。
        $p.addEventListener("pause",dispatchStatusPlayer);//媒体进入暂停状态，最常见的是通过pause()方法来触发。 当pause() 触发时pause状态只改变1次，并且媒体的pause变成 true。
        $p.addEventListener("ended",dispatchStatusPlayer);//达到了媒体的未尾或者没有更多可用的数据，将会引发一个ended事件
        $p.addEventListener("volumechange",dispatchStatusPlayer);
        $p.addEventListener("loadeddata",dispatchStatusPlayer); //the frame at the current playback position of the media has finished loading; often the first frame

        // 统一输出播放器状态的变化:这里的this是$player
        function dispatchStatusPlayer(e){
            const $player=e.target;
            const event=e.type;
            that.dispatchEventStatusVideo(event);

            // 同步状态到class
            that.$container.classList.remove("playing","play","pause","ended","volumechange","loadeddata");
            that.$container.classList.add(event);
        }
        function stopInteral(){clearInterval(that.timerInternalSync);}
        // 播放时同步播放进度到服务器
        $p.addEventListener("playing",(e)=>(that.ePlayingInitInteralSync()));
        $p.addEventListener("pause",stopInteral);
        $p.addEventListener("ended",stopInteral);
        $p.addEventListener("loadeddata",stopInteral);
        $p.addEventListener("loadstart",stopInteral);
    }
    dispatchEventStatusVideo(event){
        const that=this;
        const $player=that.player;//e.target;
        that.dispatchEvent("STATUS_VIDEO",{
            event,
            paused:$player.paused,
            ended:$player.ended,
            played:$player.played,
            currentTime :$player.currentTime,
            duration:$player.duration,
            volume:$player.volume,
            src:$player.src().replace(window.location.origin,""),
        })
    }
    // 视频播放：初次可能是点击播放器触发，继承类需要处理
    ePlayingInitInteralSync(e){
        const that=this;
        clearInterval(that.timerInternalSync);
        that.timerInternalSync=setInterval(()=>{
            that.dispatchEventStatusVideo("timeupdate");
        },1000);
        that.userActived=true;
    }
}

// 使用videojs组建的
export class ControllerPlayerVideojs extends ControllerPlayer{
    __player=false;
    get player(){return this.__player || videojs.players.videoElement;};
    get controls(){return this.player && this.player.controls()};
    set controls(isEnable){
        // 不重复设置;
        if(this.controls===isEnable)return;
        if(!this.player){
            throw new Error("没有$player或$player.controls")
        }
        this.player.controls(isEnable);
    }
    //播放控制
    load(objMedia){
        if(!objMedia)debugger
        if(this.player.load){
            this.player.src({type: 'video/mp4', src: objMedia.src});
            // debugger
            // this.player.controls(true);
            this.controls = true;
            this.$player.autoplay=objMedia.autoplay;

            return true;
        }
        return false
    }
    play(event){
        const that=this;
        if(!this.player.play || !this.player.paused()){
            // console.log("play不执行：查看状态:",this.player.paused())
            return false;
        }
        // 针对ios如果playe()时检查load情况
        // if(this.player.userActive()){
        //     console.log("用户激活?",this.player.userActive)
        // }else{
        //     console.log("用户未激活")
        //     return;
        // }
        const playPromise = this.player.play();
        let promise=playPromise;
        if (promise !== undefined) {
            promise.then(res=>{
                return true;
            }).catch(error => {
                // Auto-play was prevented
                // Show a UI element to let the user manually start playback
                console.warn("Show a UI element to let the user manually start playback")
                return false;
            }).then(res=>{
                if(res)that.resPlay(res);
            }).catch(e=>{
                let error=e.message;
                if(error!="play() failed because the user didn't interact with the document first."){
                    console.error(`[ControllerPlayer]$player.play()错误：`,e.message);
                    that.$player
                    debugger;
                }
                else that.pause();
            })
        }
        // exit early if clicked via the mouse
        // if (this.mouseused_ && event.clientX && event.clientY) {
        //     const sourceIsEncrypted = this.player.usingPlugin('eme') &&
        //                                 this.player.eme.sessions &&
        //                                 this.player.eme.sessions.length > 0;

        //     silencePromise(playPromise);
        //     if (this.player.tech(true) &&
        //     // We've observed a bug in IE and Edge when playing back DRM content where
        //     // calling .focus() on the video element causes the video to go black,
        //     // so we avoid it in that specific case
        //     !((browser.IE_VERSION || browser.IS_EDGE) && sourceIsEncrypted)) {
        //         this.player.tech(true).focus();
        //     }
        //     return;
        // }
        // console.log("play bigPlayButton1")
        // // debugger;
        // const cb = this.player.getChild('controlBar');
        // const playToggle = cb && cb.getChild('playToggle');

        // if (!playToggle) {
        // console.log("play bigPlayButton2")
        //     this.player.tech(true).focus();
        //     return;
        // }

        // const playFocus = () => playToggle.focus();
        // function isPromise(value) {
        //     return value !== undefined && value !== null && typeof value.then === 'function';
        // }
        // if (isPromise(playPromise)) {
        //     playPromise.then(playFocus, () => {});
        // } else {
        //     this.setTimeout(playFocus, 1);
        // }
    }
    pause(){
        if(!this.player.pause)return false;
        this.player.pause && this.player.pause();
        return true;
    }
    // 继续及暂停
    toggle(){
        if(this.player.paused())this.play();
        else this.pause();
    }
    
    dispatchEventStatusVideo(event){
        const that=this;
        const $player=that.player;//e.target;
        const data={
            event,
            paused:$player.paused(),
            ended:$player.ended(),
            played:$player.played(),
            currentTime :$player.currentTime(),
            duration:$player.duration(),
            volume:$player.volume(),
            src:$player.src().replace(window.location.origin,""),
        }
        that.dispatchEvent("STATUS_VIDEO",data)
    }
    // 给player添加监听
    initPlayer($player){
        const that=this;
        this.__player=videojs(document.getElementById('videoElement'), {
            controls: true, // 是否显示控制条
            // poster: 'xxx', // 视频封面图地址
            preload: 'auto',
            autoplay: false,
            fluid: true, // 自适应宽高
            language: 'zh-CN', // 设置语言
            muted: false, // 是否静音
            inactivityTimeout: false,
            userActions: {
                click: ()=>(that.toggle()),
            },
            controlBar: { // 设置控制条组件
              /* 设置控制条里面组件的相关属性及显示与否  */
              'currentTimeDisplay':true,
              'timeDivider':true,
              'durationDisplay':true,
              'remainingTimeDisplay':false,
              'volumeMenuButton':true,
              volumePanel: {
                inline: false,
              },
            
              /* 使用children的形式可以控制每一个控件的位置，以及显示与否 */
              children: [
                // {name: 'playToggle'}, // 播放/暂停按钮
                {name: 'currentTimeDisplay'}, // 视频当前已播放时间
                {name: 'progressControl'}, // 播放进度条
                {name: 'durationDisplay'}, // 视频播放总时间
                { // 倍数播放，可以自己设置
                  name: 'playbackRateMenuButton',
                  'playbackRates': [0.5, 1, 1.5, 2, 2.5]
                },
                {
                  name: 'volumePanel', // 音量控制
                  inline: false, // 不使用水平方式
                },
                {name: 'FullscreenToggle'} // 全屏
              ]
            },
            sources:[ // 视频来源路径
                // {
                //     src: '//vjs.zencdn.net/v/oceans.mp4',
                //     type: 'video/mp4',
                //     poster: '//vjs.zencdn.net/v/oceans.png'
                // }
            ]
          }, function (){
            console.log('视频可以播放了',this);
            that.__player=this;
            const $p=that.player;
            that.player.usingNativeControls(false);
            // 大播放按钮改为请求服务器
            // 只能用他的按钮来在ios驱动视频播放
            // 先驱动再暂停，等服务器消息？
            // that.player.bigPlayButton.handleClick=(event)=>{that.play(event);that.pause();that.eBnPlay(event);};
            that.player.bigPlayButton.handleClick=(event)=>{document.ws && document.ws.command('requestPlay',[])};

            // $p.on("playing",dispatchStatusPlayer); //当播放准备开始时(之前被暂停或者由于数据缺乏被暂缓)被触发
            // $p.on("play",dispatchStatusPlayer);//当 paused 属性由 true 转换为 false 时触发 play 事件，事件触发原因一般为 play() 方法调用，或者 autoplay 标签设置。
            // $p.on("pause",dispatchStatusPlayer);//媒体进入暂停状态，最常见的是通过pause()方法来触发。 当pause() 触发时pause状态只改变1次，并且媒体的pause变成 true。
            // $p.on("ended",dispatchStatusPlayer);//达到了媒体的未尾或者没有更多可用的数据，将会引发一个ended事件
            // $p.on("volumechange",dispatchStatusPlayer);
            // $p.on("loadeddata",dispatchStatusPlayer); //the frame at the current playback position of the media has finished loading; often the first frame

            // // 统一输出播放器状态的变化:这里的this是$player
            // function dispatchStatusPlayer(e){
            //     const $player=that.player;//e.target;
            //     const event=e.type;
            //     that.dispatchEventStatusVideo(event);

            //     // 同步状态到class
            //     that.$container.classList.remove("playing","play","pause","ended","volumechange","loadeddata");
            //     that.$container.classList.add(event);
            // }
            // function stopInteral(){clearInterval(that.timerInternalSync);}
            // // 播放时同步播放进度到服务器
            // $p.on("playing",(e)=>(that.ePlayingInitInteralSync));
            // $p.on("pause",stopInteral);
            // $p.on("ended",stopInteral);
            // $p.on("loadeddata",stopInteral);
            // $p.on("loadstart",stopInteral);
        });
        super.initPlayer($player);
    }
}
// 带视频附属信息的
export class ControllerPlayerInfo extends ControllerPlayerVideojs{

    // 展示视频信息
    renderVideoInfo(v){
        const $videoInfo=this.$container.querySelector(".videoInfo");
        let $title=$videoInfo.querySelector(".title");
        if($title)$title.innerText=v.title;
        let $poster=$videoInfo.querySelector(".poster");
        if($poster && v.poster)$poster.src=v.poster;
    }
    renderPlayback(currentTime,duration){
        if(currentTime===undefined || duration===undefined){
            console.log("[renderPlayback]未定义currentTime,duration跳过")
            return false;
        }
        // isNaN(currentTime)
        const $container=this.$container
        let $playback=this.$container.querySelector(".placyback.progress .progress-bar");
        if($playback){
            // UI显示
            let percent=Math.round((currentTime/duration)*100) || 0;
            $playback.innerText= `${getDuration(currentTime*1000)}/${getDuration(duration*1000)}`;
            $playback.setAttribute("aria-valuenow",percent);
            $playback.style.setProperty("width",percent + "%");
        }
    }
}
export class ControllerPlayerUI extends ControllerPlayerInfo{
    get $bnRestNow(){return this.$container.querySelector(`.timerSetting .restNow button`);}
    get $bnReadyToPlay(){return this.$container.querySelector(`.timerSetting .readyToPlay button`);}
    get userActived(){return this.__userActived}
    set userActived(v){
        // 第一次激活
        if(v && !this.__userActived){
            this.$container.classList.add("userActived");
        }
        super.userActived=v;
    }

    constructor(in$container){
        super(in$container);
        // 初始化UI
        this.initUI();
    }
    __getDomPlayControl(){
        const $manager=document;//this.$container.querySelector(".manager");
        const $isLoop = $manager.getElementsByName("isLoop");        
        const $isSingle= $manager.getElementsByName("isSingle");
        const $isRandom=$manager.getElementsByName("isRandom");

        const $isExtraPlay=$manager.getElementById("$statusExtraPlayStatus");
        const $isExtraPlayEnabled=$manager.getElementById("$switchIsExtraPlayEnable");

        const $sectionPlay =$manager.querySelector(".sectionPlay.accordion-item");
        const $sectionNow  =$manager.querySelector(".sectionPlay.accordion-item .accordion-header button .badge");
        const $sectionPlayBody=$manager.querySelector(".sectionPlay.accordion-item .accordion-body");


        return{
            $isLoop:$isLoop.length>0?$isLoop :false,
            $isSingle:$isSingle.length>0?$isSingle :false,
            $isRandom:$isRandom.length>0?$isRandom :false,
            $isExtraPlay        ,
            $isExtraPlayEnabled ,
            $sectionPlay ,
            $sectionNow  ,
            $sectionPlayBody,
        }
    }
    __command(strCommand,params){
        document.ws && document.ws.command(strCommand,params)
    }
    // 继续及暂停改为请求服务器
    toggle(){
        if(this.player.paused())this.__command("requestPlay",[]);
        else this.__command("requestPause",[]);
    }
    // 视频播放：初次可能是点击播放器触发，继承类需要处理
    ePlayingInitInteralSync(e){
        const that=this;
        // 可能是点击播放器触发的不可控play，这里同步到服务器
        // 暂停？
        if(that.userActived===false){
            that.pause();
            console.warn("用户点击播放器触发播放，取消掉;并改从服务器确认");
            that.__command("requestPlay",[]);
        }
        super.ePlayingInitInteralSync(e);
    }
    // UI
    initUI(){
        const that=this;
        const $manager=this.$container.querySelector(".manager");
        const $bnPlay=$manager.querySelector(".btn.play");
        const $bnPause=$manager.querySelector(".btn.pause");
        const $bnNext=$manager.querySelector(".btn.next");
        const $bnPrev=$manager.querySelector(".btn.prev");
        const $bnStop=$manager.querySelector(".btn.stop");

        $bnPlay && $bnPlay.addEventListener("click",this.eBnPlay);
        $bnPause && $bnPause.addEventListener("click",this.eBnPause);
        $bnNext && $bnNext.addEventListener("click",this.eBnNext);
        $bnPrev && $bnPrev.addEventListener("click",this.eBnPrev);

        $bnStop && $bnStop.addEventListener("click",this.eBnRestNow);

        // 播放模式&超时播放
        const {
            $isLoop             ,
            $isSingle            ,
            $isRandom           ,
            $isExtraPlay        ,
            $isExtraPlayEnabled ,
        }=this.__getDomPlayControl();
        function eRadio(e){
            const key=e.target.name;
            const $manager=document;//this.$container.querySelector(".manager");
            const $listRadios = $manager.getElementsByName(key);        
            let objRes={};
    
            objRes[key]=!$listRadios[0].checked;
            document.ws && document.ws.command('requestControllerPlayMode',[objRes]);
            return objRes;
        }
        if($isLoop)$isLoop[0].addEventListener("input" , eRadio);
        if($isSingle)$isSingle[0].addEventListener("input", eRadio);
        if($isRandom)$isRandom[0].addEventListener("input",eRadio);
        if($isLoop)$isLoop[1].addEventListener("input" , eRadio);
        if($isSingle)$isSingle[1].addEventListener("input", eRadio);
        if($isRandom)$isRandom[1].addEventListener("input",eRadio);

        if($isExtraPlayEnabled)$isExtraPlayEnabled.addEventListener("change",(e)=>{
            document.ws && document.ws.command('setControllerExtraPlay',[e.target.checked]);
        })
        // 计时器功能
        let $bnRestNow=that.$bnRestNow;
        let $bnReadyToPlay=that.$bnReadyToPlay;
        // if($bnRestNow)$bnRestNow.addEventListener("click",(e)=>{
        //     let time=e.target.parentElement.querySelector("input").value;
        //     let timeMilliseconds=toMilliseconds(time);
        //     that.__command("restNow",[timeMilliseconds]);
        // })
        // if($bnReadyToPlay)$bnReadyToPlay.addEventListener("click",(e)=>{
        //     let time=e.target.parentElement.querySelector("input").value;
        //     let timeMilliseconds=toMilliseconds(time);
        //     that.__command("readyToPlay",[timeMilliseconds]);
        // })

        // 读取timerPicker当前数值
        function getStrTimerPicker(strClassGroup){
            // 新的timerPicker
            const $ulHours = that.$container.querySelector(`.timerSetting ${strClassGroup} timePicker picker.hours ul`);
            const $ulMinutes=that.$container.querySelector(`.timerSetting ${strClassGroup} timePicker picker.minutes ul`);
            const $ulSeconds=that.$container.querySelector(`.timerSetting ${strClassGroup} timePicker picker.seconds ul`);
            function getIdxNow($tar){
                let n=false;
                [].slice.call($tar.children).forEach(($n, idx)=>{
                    const yLi=$n.getBoundingClientRect().top+($n.getBoundingClientRect().height/2);
                    const yUl=$tar.getBoundingClientRect().top+($tar.getBoundingClientRect().height/2);
                    if (Math.abs(yLi - yUl) < 10) {
                        // 此刻的ele元素就是当前定位的元素
                        // ... 你可以对ele做你想做的事情
                        n=idx;
                        return idx;
                    } else {
                        // 此刻的ele元素不是当前定位的元素
                    }
                });
                if(n===false)debugger
                return n;
            }
            let hours=getIdxNow($ulHours);
            let minutes=getIdxNow($ulMinutes);
            let seconds=getIdxNow($ulSeconds);
            return `${hours}:${minutes}:${seconds}`;
        }
        // $bnRestNow=that.$container.querySelector(`.timerSetting .restNow button`);
        if($bnRestNow)$bnRestNow.addEventListener("click",(e)=>{
            let time=getStrTimerPicker(".restNow");
            let timeMilliseconds=toMilliseconds(time);
            console.log(`$bnResetNow计算timerPicker`,time,timeMilliseconds,"即将上传服务器")
            that.__command("restNow",[timeMilliseconds]);
        })
        // $bnReadyToPlay=that.$container.querySelector(`.timerSetting .readyToPlay button`);
        if($bnReadyToPlay)$bnReadyToPlay.addEventListener("click",(e)=>{
            let time=getStrTimerPicker(".readyToPlay");
            let timeMilliseconds=toMilliseconds(time);
            console.log(`$bnResetNow计算timerPicker`,time,timeMilliseconds,"即将上传服务器")
            that.__command("readyToPlay",[timeMilliseconds]);
        })
    }
    // 从UI触发的普通播放按钮
    eBnPlay(e){
        this.__command("requestPlay",[])
    }
    // 从UI触发的普通暂停按钮
    eBnPause(e){
        document.ws && document.ws.command('requestPause',[]);
    }
    // 从UI触发的下一个按钮
    eBnNext(e){
        document.ws && document.ws.command('requestNext',[]);
    }
    // 从UI触发的下一个按钮
    eBnPrev(e){
        document.ws && document.ws.command('requestPrev',[]);
    }
    // 从UI触发的现在休息按钮
    eBnRestNow(e){
        document.ws && document.ws.command('restNow',[])
    }
    // 同步计时器设置
    syncTimerControl(objPlayControl){
        const that=this;
        // const $inputTimeResting=that.$bnRestNow.parentElement.querySelector("input");
        // const $inputTimePlay=that.$bnReadyToPlay.parentElement.querySelector("input");

        // if($inputTimePlay)$inputTimePlay.value=getObjDuration(objPlayControl.timePlay).time;
        // if($inputTimeResting)$inputTimeResting.value=getObjDuration(objPlayControl.timeResting).time;
        // timePicker组件
        function updateTimerPicker(strClassGroup,objDuration){
            // 新的timerPicker
            const $ulHours = that.$container.querySelector(`.timerSetting ${strClassGroup} timePicker picker.hours ul`);
            const $ulMinutes=that.$container.querySelector(`.timerSetting ${strClassGroup} timePicker picker.minutes ul`);
            const $ulSeconds=that.$container.querySelector(`.timerSetting ${strClassGroup} timePicker picker.seconds ul`);
            function scroll($tar,value){
                const $liNow=$tar.querySelector(`[idx='${value}']`);
                // let offset=$liNow.offsetTop-($liNow.clientHeight*3);
                let offset=$liNow.getBoundingClientRect().top-$tar.getBoundingClientRect().top-($liNow.clientHeight*1.5);
                $tar.scrollTo({top:offset,type:"smooth"});
            }
            scroll($ulSeconds,objDuration.secondsRound);
            scroll($ulMinutes,objDuration.minutesRound);
            scroll($ulHours,objDuration.hoursRound);
        }
        updateTimerPicker(".restNow",getObjDuration(objPlayControl.timeResting));
        updateTimerPicker(".readyToPlay",getObjDuration(objPlayControl.timePlay));
    }
    // 同步显示服务器播放模式
    syncPlayControl(objPlayControl){
        const {
            $isLoop             ,
            $isSingle            ,
            $isRandom           ,
            $isExtraPlay        ,
            $isExtraPlayEnabled ,
        }=this.__getDomPlayControl();

        if($isLoop){
            $isLoop[0].checked=!objPlayControl.isLoop;
            $isLoop[1].checked=objPlayControl.isLoop;
        }
        if($isSingle){
            $isSingle[0].checked=!objPlayControl.isSingle;
            $isSingle[1].checked=objPlayControl.isSingle;
        }
        if($isRandom){
            $isRandom[0].checked=!objPlayControl.isRandom;
            $isRandom[1].checked=objPlayControl.isRandom;
        }
        if($isExtraPlay){
            if(objPlayControl.$isExtraPlayEnabled){
                $isExtraPlay.innerText="关闭";
                $isExtraPlay.classList.remove("btn-success","btn-warning","btn-danger");
                $isExtraPlay.classList.add("btn-secondary");
            }
            else{
                $isExtraPlay.innerText="开启";
                if(objPlayControl.isExtraPlaying){
                    $isExtraPlay.innerText="正在超时播放";
                    $isExtraPlay.classList.remove("btn-secondary","btn-success","btn-danger");
                    $isExtraPlay.classList.add("btn-warning");
                }else{
                    if(objPlayControl.isExtraEnded) {
                        $isExtraPlay.innerText="超时播放已结束";
                        $isExtraPlay.classList.remove("btn-secondary","btn-success","btn-warning");
                        $isExtraPlay.classList.add("btn-danger");
                    }else {
                        $isExtraPlay.innerText="正在计时播放";
                        $isExtraPlay.classList.remove("btn-secondary","btn-warning","btn-danger");
                        $isExtraPlay.classList.add("btn-success");
                    }
                }
            }
        }
        if($isExtraPlayEnabled)$switchIsExtraPlayEnable.checked=objPlayControl.isExtraPlayEnabled?true:false;
    }
    // 同步分段播放设置
    syncSectionPlay(objPlayControl){
        const that=this;
        const {
            $sectionPlay ,
            $sectionNow  ,
            $sectionPlayBody  ,
        }=this.__getDomPlayControl();
        // 渲染列表;
        if($sectionPlayBody){
            // nunjucks渲染播放列表dom
            var strDomPlaylist = nunjucks.render('/components/Sections.nj', { objPlayControl });
            let domNew=document.createRange().createContextualFragment(strDomPlaylist);
            // 添加到document
            $sectionPlayBody.replaceChildren(domNew);
            // 修改分段数量的监听
            const $rangeLengthSection=$sectionPlayBody.querySelector(".lengthSection .rangeLengthSection")
            if($rangeLengthSection){
                $rangeLengthSection.addEventListener("input",(e)=>{
                    const $text=$rangeLengthSection.parentElement.querySelector("label");
                    $text.innerText=`每分段${e.target.value}个`;
                    
                    that.__command('setLengthSection',[e.target.value])
                })
            }
            // 选择分段添加监听
            const $listSections=$sectionPlayBody.querySelector(".sectionPlay.accordion-item .listSections");
            if($listSections){
                const $listSectionRadios=$listSections.querySelectorAll("[name=idxSectionNow]");
                $listSectionRadios.forEach($radio=>{
                    $radio.addEventListener("input",(e)=>{
                        if(e.target.checked){
                            that.__command('setIdxSectionNow',[e.target.value])
                        }
                    })
                })
            }
        }

        // 显示当前片段情况;
        if($sectionNow){
            $sectionNow.innerText=`当前：${objPlayControl.idxSectionNow+1}/${objPlayControl.cntSections}，每段(${objPlayControl.lengthSection})个`;
            if(objPlayControl.cntSections>1){
                $sectionNow.classList.replace("btn-secondary","btn-success");
            }else{
                $sectionNow.classList.replace("btn-success","btn-secondary");
            }
        }
    }
}
export class ControllerPlayerExtraPlay extends ControllerPlayerUI{
    get $playerOverlay(){return window.$playerOverlay};


    // 显示overlay
    showOverlay(){
        this.$playerOverlay.classList.add("show");
    }
    // 隐藏overlay
    hideOverlay(){
        this.$playerOverlay.classList.remove("show");
    }
    //播放控制
    load(objMedia){
        if(!super.load(objMedia))return false;
        // UI隐藏playerOverlay
        this.hideOverlay();        
    }
    // play的返回函数
    resPlay(res){
        const that=super.resPlay(res)
        // UI隐藏playerOverlay
        that.hideOverlay();
        return res;
    }
    openup(){
        super.openup();
        // UI隐藏playerOverlay
        this.hideOverlay();        
    }
    // UI
    initUI(){
        super.initUI();
        const $bnPlayExtra=this.$container.querySelector(".btn.playExtra");
        const $bnRestNow=this.$container.querySelector(".btn.restNow");
        $bnRestNow && $bnRestNow.addEventListener("click",this.eBnRestNow);
        $bnPlayExtra && $bnPlayExtra.addEventListener("click",this.eBnPlayExtra);
    }
    // 从UI触发的继续播放按钮
    eBnPlayExtra(e){
        document.ws && document.ws.command('requestPlayExtra',[]);
    }
}
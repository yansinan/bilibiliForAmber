
// require: TweenMax,TimelineMax,physics2D
// import "//cdnjs.cloudflare.com/ajax/libs/gsap/1.17.0/TweenMax.min.js";
import "/public/assets/TweenMax.min.js";
import "/public/assets/Physics2DPlugin.min.js";
const svg=`        
    <svg version="1.1" xmlns="https://www.w3.org/2000/svg" xmlns:xlink="https://www.w3.org/1999/xlink" xmlns:a="https://ns.adobe.com/AdobeSVGViewerExtensions/3.0/" x="0px" y="0px" width="600px" height="600px" viewBox="0 0 600 600" enable-background="new 0 0 600 600" xml:space="preserve">
    <defs>
        <circle id="grain" cx="0" cy="0" r="2" fill="antiquewhite" />
        <clipPath id="topMask">
            <path class="topMask" fill="#6D00BF" d="M316.7,266.3c-0.2,0.1-3.7,1.5-4.8,2.5c0,0,0,0,0,0.1c-1.8,1.5-3.2,4.5-3.2,7.1l-1.6,0l-1.4,0c0-2.6-1.4-5.6-3.2-7.1c0,0,0-0.1,0-0.1c-1.1-1-4.6-2.5-4.8-2.5C237.1,249.5,195,174,188,91h119h119.3C419.3,174,377.2,249.5,316.7,266.3z" />

        </clipPath>
        <clipPath id="botMask">
            <path class="botMask" fill="#6D00BF" d="M316.7,283.7c-0.2-0.1-3.7-1.5-4.8-2.5c0,0,0,0,0-0.1c-1.8-1.5-3.2-4.5-3.2-7.1l-1.6,0l-1.4,0c0,2.6-1.4,5.6-3.2,7.1c0,0,0,0.1,0,0.1c-1.1,1-4.6,2.5-4.8,2.5C237.1,300.5,195,376,188,459h119h119.3C419.3,376,377.2,300.5,316.7,283.7z" />

        </clipPath>
    </defs>

    <g class="allGrouped">
        <g clip-path="url(#topMask)">
            <rect class="topSand" x="0" y="90" fill="#F7E0B7" width="600" height="185" />
        </g>
        <g clip-path="url(#botMask)">
            <ellipse class="bottomSand" fill="#F7E0B7" cx="307.5" cy="580" rx="47.5" ry="120" />
        </g>
        <rect class="top" x="175" y="70" fill="#F1AF31" width="263" height="21" />
        <line class="drip" fill="none" stroke="#F7E0B7" stroke-width="2" stroke-miterlimit="10" x1="307" y1="275" x2="307" y2="460" />
        <path class="body" opacity="0.23" fill="#FFFFFF" d="M432.2,459H180.8c4.3-90,49.8-165,108.7-175.2c6.1-1,10.3-5.2,10.3-8.8c0-3-4.2-7.8-10.3-8.8C230.6,256,185.2,180.5,180.8,91h251.3c-4.3,89.6-49.7,166.3-108.8,175.2c-6,0.9-10.2,6.1-10.2,8.8c0,2.7,4.3,7.9,10.2,8.8C382.5,292.7,427.8,369,432.2,459z" />

        <path class="topShadow" fill="#121212" opacity="0.12" d="M432.5,91h-252c0.3,4.1,0.8,8.8,1.4,14h249.3C432,98.3,432.2,95,432.5,91z" />
        <path class="botShadow" fill="#121212" opacity="0" d="M432.5,459h-252c0.3-4.1,0.8-8.8,1.4-14h249.3C432,451.7,432.2,455,432.5,459z" />

        <path class="rightShine" opacity="0.10" fill="#FFFFFF" d="M316.6,283.8c-5.2-1.2-8-6.1-8-8.8c0-2.7,2.8-7.5,8-8.8c58.6-14,105.6-87,106.5-175.2h-22.8c-3.6,85.6-38.3,168.8-102.8,177.2c0,0,8,0.7,8,6.8c0,6.2-8,6.8-8,6.8c64.5,8.3,99.2,91.6,102.8,177.2h22.8C422.3,370.8,375.3,297.8,316.6,283.8z" />
        <path class="leftShine" opacity="0.28" fill="#FFFFFF" d="M297,283.8c5.2-1.2,8-6.1,8-8.8c0-2.7-2.8-7.5-8-8.8c-58.6-14-105.6-87-106.5-175.2h22.8c3.6,85.6,38.3,168.8,102.8,177.2c0,0-8,0.7-8,6.8c0,6.2,8,6.8,8,6.8c-64.5,8.3-99.2,91.6-102.8,177.2h-22.8C191.4,370.8,238.4,297.8,297,283.8z" />

        <g class="grainGroup">
            <use xlink:href="#grain" x="0" y="0" />
            <use xlink:href="#grain" x="0" y="0" />
            <use xlink:href="#grain" x="0" y="0" />
            <use xlink:href="#grain" x="0" y="0" />
            <use xlink:href="#grain" x="0" y="0" />
            <use xlink:href="#grain" x="0" y="0" />
            <use xlink:href="#grain" x="0" y="0" />
            <use xlink:href="#grain" x="0" y="0" />
        </g>
        <rect class="bottom" x="175" y="459" fill="#F1AF31" width="263" height="21" />
    </g>
    <circle class="circleDragger" cx="300" cy="300" r="300" opacity="0" />

</svg>`
export class Sandglass extends EventTarget{
    // xmlns = "http://www.w3.org/2000/svg";
    sandTime = 0;//秒
    timeLeft = 0;
    get playhead(){return this.tl && this.tl.time();};
    set playhead(v){
        if(this.tl)this.tl.time(v);
        else debugger;
    }
    // 控制掉落迭代的
    grainIsPaused = false;

    tl=false;//时间线
    grainTl=false;//掉落时间线;

    constructor($container){
        super();
        this.$container=$container;
        // 初始化svg        
        this.templateDomSvg=document.createRange().createContextualFragment(svg);
        // 添加到document
        this.$container.replaceChildren(this.templateDomSvg);
    }
    select(s) {return document.querySelector(s);};
    selectAll(s) {return document.querySelectorAll(s);};
    // get $container      (){return this.select('.containerSandglass');}
    get $botMask        (){return this.select('.botMask');}
    get $topSand        (){return this.select('.topSand');}
    get $bottomSand     (){return this.select('.bottomSand');}
    get $drip           (){return this.select('.drip');}
    get $allGrouped     (){return this.select('.allGrouped');}
    get $leftShine      (){return this.select('.leftShine');}
    get $rightShine     (){return this.select('.rightShine');}
    get $topShadow      (){return this.select('.topShadow');}
    get $botShadow      (){return this.select('.botShadow');}
    get $circleDragger  (){return this.select('.circleDragger');}
    get $allGrains      (){return this.selectAll('.grainGroup use');}
    get $grainGroup     (){return this.select('.grainGroup');}

    start(timeTotalSeconds,timeNowSeconds=0){
        if(timeTotalSeconds!=this.sandTime){          
            this.reinit(timeTotalSeconds);
        }
        // this.playhead=timeNowSeconds;
        if(this.tl)this.tl.seek(timeNowSeconds);
    }
    reinit(timeTotalSeconds){
        const that=this;
        if(this.tl){
            this.grainIsPaused = false;
            this.restartGrains();
            this.tl.pause(0);
            this.tl.kill();
        }
        this.sandTime=timeTotalSeconds;
        //center the container cos it's pretty an' that
        TweenMax.set(this.$container, {
            position: 'absolute',
            top: '50%',
            left: '50%',
            xPercent: -50,
            yPercent: -50
        })
        TweenMax.set(this.$botMask, {
            x: '-=1'
        })
        TweenMax.set(this.$allGrouped, {
            svgOrigin: '306.5 275'
        })
        TweenMax.set(this.$circleDragger, {
            transformOrigin: '50% 50%'
        })
        TweenMax.set(this.$drip, {
            drawSVG: '0% 0%'
        })
        // 下落
        this.grainTl = new TimelineMax();

        this.tl = new TimelineMax({
            repeat: 0,
            onComplete: ()=>(that.pauseGrains())
        });
        that.createGrains();

        this.tl.to(this.$drip, 1, {
            drawSVG: '100% 0%',
            ease: Expo.easeIn
        })
        .addCallback(()=>(that.createGrains()))
        .to(this.$topSand, this.sandTime, {
            attr: {
                y: '+=189'
            },
            ease: Linear.easeNone
        })
        .to(this.$bottomSand , this.sandTime, {
            attr: {
                cy: '-=165',
                rx: '+=200'
            },
            transformOrigin: '50% 50%',
            ease: Linear.easeNone
        }, '-=' + this.sandTime)
        .fromTo(this.$grainGroup, this.sandTime, {
            x: 307,
            y: 465
        }, {
            y: 296,
            ease: Linear.easeNone
        }, '-=' + this.sandTime)
        .addCallback(()=>(that.pauseGrains()))
        .to(this.$drip, 1, {
            drawSVG: '100% 100%',
            ease: Linear.easeNone
        })
        .addCallback(()=>(that.doFinished()), '+=0')

        // .to(this.$leftShine, 1, {
        //     alpha: 0.1,
        //     ease: Linear.easeNone
        // })
        // .to(this.$rightShine, 1, {
        //     alpha: 0.28,
        //     ease: Linear.easeNone
        // }, '-=1')

        // .to(this.$topShadow, 1, {
        //     alpha: 0,
        //     ease: Linear.easeNone
        // }, '-=1')
        // .to(this.$botShadow, 1, {
        //     alpha: 0.12,
        //     ease: Linear.easeNone
        // }, '-=1')

        // .to(this.$bottomSand , 1, {
        //     attr: {
        //         cy: '-=40'
        //     },
        //     ease: Linear.easeNone
        // }, '-=1')
    }
    // 当前时间，重置沙漏
    reset() {

        TweenMax.set([this.$circleDragger, this.$allGrouped], {
            rotation: 0
        })
        // {# myDraggable[0].disable(); #}
        if(this.tl)this.tl.play(0);
    
        this.grainIsPaused = false;
        this.restartGrains();
    }



// {# 
// var myDraggable = Draggable.create(this.$circleDragger, {
//     type: 'rotation',
//     onDrag: onDrag,
//     throwProps: true,
//     onThrowUpdate: onDrag,
//     snap: [180],
//     minDuration: 2,
//     //bounds:{minRotation:0, maxRotation:180},
//     onComplete: reset,
//     onPress: onPress,
//     onThrowComplete: reset,
//     overshootTolerance: 0
// })
// myDraggable[0].disable();

// function onPress() {
//     this.playhead = this.tl.time();
// }

// function onDrag() {

//     TweenMax.set(this.$allGrouped, {
//         rotation: this.$circleDragger._gsTransform.rotation
//     })

//     this.timeLeft = this.tl.duration() - this.playhead;
//     var percent = (this.$circleDragger._gsTransform.rotation / 180) * this.timeLeft;

//     this.tl.time(this.playhead + percent)
// }

// function setDragger() {

//     myDraggable[0].enable();
//     this.tl.pause();

//     // this.pauseGrains();

//     //if you want something to happen when the sand has finished do it here
//     //this.doFinished();

// }
// #}

    // 结束触发;
    doFinished() {
        this.dispatchEvent(new CustomEvent("complete",{timeTotal:this.sandTime}));
    }

    // 开始掉落
    createGrains() {
        const that=this;
        // 掉落迭代
        function createGrainAnim(el, id) {
            if (that.grainIsPaused) {
                return;
            }
            var angle = that.randomBetween(-180, 0);
            var vel = that.randomBetween(10, 50);
    
            TweenMax.set(el, {
                x: 0,
                y: 0,
                attr: {
                    x: 0
                }
    
            })
            el.grainId = id;
            //
            var t = TweenMax.to(el, that.randomBetween(1, 3) / 10, {
                physics2D: {
                    velocity: 180,
                    angle: angle,
                    //acceleration:1000, 
                    gravity: 620,
                    accelerationAngle: 0
                }, 
                //repeat:-1
                onComplete: createGrainAnim,
                onCompleteParams: [el, el.grainId]
            })
    
            //that.grainTl.add(t, (i+1)/100)
        }
        for (var i = 0; i < that.$allGrains.length; i++) {
            createGrainAnim(that.$allGrains[i], i);
        }
    }
    // 功能函数
    randomBetween(min, max) {
        return Math.floor(Math.random() * (max - min + 1) + min);
    }
    // 暂停掉落
    pauseGrains() {

        this.grainIsPaused = true;
        for (var i = 0; i < this.$allGrains.length; i++) {
            TweenMax.set(this.$allGrains[i], {
                alpha: 0,
                attr: {
                    x: 0,
                    y: 0
                }
            })
        }
    }
    // 重置掉落reset=>
    restartGrains() {
        for (var i = 0; i < this.$allGrains.length; i++) {
            TweenMax.set(this.$allGrains[i], {
                alpha: 1,
                x: 307,
                y: 465
            })
        }
    }
}
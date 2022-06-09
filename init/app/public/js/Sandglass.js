
// require: TweenMax,TimelineMax,physics2D
import "//cdnjs.cloudflare.com/ajax/libs/gsap/1.17.0/TweenMax.min.js";
import "/public/assets/Physics2DPlugin.min.js";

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
        // this.init(timeTotalSeconds,0);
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
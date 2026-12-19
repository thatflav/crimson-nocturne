var prior=0
var start=0,last=0,blink=0,tx=0,ty=0,gx=0,gy=0,lid=0
function look(x,y,now) {
    last=now
    tx=Math.max(-1,Math.min(1,(x-930)/(x < 930 ? 1721 : 606)))
    ty=Math.max(-1,Math.min(1,(y-445)/(y < 445 ? 732 : 579)))
}
function eye(c,img,x,y,w,h,a) {
    c.save()
    c.translate(x,y)
    c.rotate(a)
    c.beginPath()
    c.moveTo(-w,0)
    c.quadraticCurveTo(-w*.1,-2*h,w,0)
    c.quadraticCurveTo(0,2*h,-w,0)
    c.clip()
    c.translate(gx*w*.30*Math.cos(a)+gy*h*.35*Math.sin(a),gy*h*.35*Math.cos(a)-gx*w*.30*Math.sin(a))
    c.rotate(-a)
    c.drawImage(img,x-80,y-70,160,140,-80,-70,160,140)
    c.restore()
}
// Cover the original lashes as well as the iris, preserving the brow and fringe.
function eyelids(c,img,z){
    c.save()
    c.globalAlpha=Math.min(1,z*1.6)
    c.beginPath()
    c.moveTo(816,390)
    c.bezierCurveTo(844,384,872,410,882,450)
    c.lineTo(872,469)
    c.lineTo(834,464)
    c.lineTo(817,458)
    c.closePath()
    c.moveTo(939,447)
    c.lineTo(960,429)
    c.quadraticCurveTo(1000,411,1050,429)
    c.lineTo(1077,464)
    c.lineTo(1051,500)
    c.lineTo(1016,505)
    c.lineTo(969,491)
    c.lineTo(942,468)
    c.closePath()
    c.clip()
    // Reuse the portrait's halftone skin instead of a uniform dot grid.
    for(var i=0;i<4;i++){
        c.drawImage(img,965,504,40,22,812,383+i*22,40,22)
        c.drawImage(img,966,504,63,22,852,383+i*22,63,22)
        for(var j=0;j<3;j++)
            c.drawImage(img,966,504,63,22,929+j*63,418+i*22,63,22)
    }
    var shade=c.createLinearGradient(0,395,0,490)
    shade.addColorStop(0,"rgba(58,14,20,0.22)")
    shade.addColorStop(.65,"rgba(95,18,30,0.06)")
    shade.addColorStop(1,"rgba(95,18,30,0)")
    c.fillStyle=shade
    c.fillRect(810,380,270,130)
    c.restore()
    c.save()
    c.globalAlpha=Math.min(1,z*1.6)
    c.fillStyle="#090407"
    c.translate(0,-18*(1-z))
    c.beginPath()
    c.moveTo(947,456)
    c.bezierCurveTo(982,466,1024,481,1075,449)
    c.bezierCurveTo(1040,490,980,472,947,456)
    c.fill()
    c.beginPath()
    c.moveTo(872,450)
    c.quadraticCurveTo(837,442,811,408)
    c.quadraticCurveTo(831,448,872,450)
    c.fill()
    function lash(x,y,dx,dy){
        c.beginPath()
        c.moveTo(x,y)
        c.quadraticCurveTo(x+dx*.5,y+4,x+dx,y+dy)
        c.quadraticCurveTo(x+dx*.42,y+1,x,y-3)
        c.fill()
    }
    for(var k=0;k<6;k++){
        lash(1016+k*8,473-.44*k*k-1,10+k,7-k)
        lash(847-k*5,445-2*k-.35*k*k,-4-k,3-k*.4)
    }
    c.restore()
}
function frame(c,img,now,paused) {
    if(!start){ start=last=now; blink=now+3000 }
    var idle=now-last
    var dt=prior ? Math.max(0,Math.min(150,now-prior)) : 42
    prior=now
    var follow=1-Math.pow(.78,dt/42),closeRate=1-Math.pow(.76,dt/42)
    if(paused || now>blink+250 || blink-now>7500) blink=now+3000+Math.random()*4000
    gx+=follow*((idle>3000?-.35:tx)-gx)
    gy+=follow*((idle>3000?0:ty)-gy)
    lid=paused ? 1 : lid*(1-closeRate)
    if(lid<.002) lid=0
    if(lid>=.999) lid=1
    var sleep=lid
    lid=Math.max(lid,1-Math.abs(now-blink-115)/115)
    c.clearRect(0,0,310,150)
    c.save()
    c.translate(-780,-370)
    eye(c,img,1011,463,52,21,.14)
    eye(c,img,848,430,33,19,.65)
    if(lid>0) eyelids(c,img,lid)
    c.restore()
    lid=sleep
}

var motes=[]
function seedWind(){
    var seed=12345
    function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
    var chars="01:+=*<>/{}#%abcdefABCDEFxyz"
    for(var i=0;i<52;i++){
        var y=160+rand()*790, phase=rand(), life=13+rand()*9
        var distance=i%4===0?1:.17+.79*rand()*rand()
        for(var j=0;j<4;j++){
            var h=y+rand()*58-29
            var x=h<225?760:h<295?760-(h-225)*1.25:h<490?668:h<596?687:h<795?678:h<905?747:693
            motes.push({x:x+rand()*24-10,y:h,phase:phase+j*.036,cycles:Math.round(60/(life+.16*j)),
                distance:Math.min(1,distance+.15*rand()),angle:rand()*6.28,
                lift:rand()*175-116,size:12+Math.floor(rand()*7),
                ink:rand()<.13?"#ffa0af":rand()<.5?"#ff3858":"#cc173b",
                glyph:chars.charAt(Math.floor(rand()*chars.length))})
        }
    }
}
var cache=new Array(1440)
function positions(index){
    if(!motes.length) seedWind()
    if(cache[index]) return cache[index]
    var out=new Float32Array(4*motes.length)
    var theta=index*2*Math.PI/1440
    var clock=theta/(2*Math.PI)+(.42*Math.sin(theta*11)+.19*Math.sin(theta*18))/60
    for(var i=0;i<motes.length;i++){
        var p=motes[i],u=(clock*p.cycles+p.phase)%1
        var f=p.distance*u*(.48+.52*u)
        var a=theta*15+p.angle+u*5
        var x=p.x-(p.x+202)*f+9*Math.sin(a)*Math.sin(Math.PI*u)
        var y=p.y+u*p.lift+Math.min(1,u*5)*(35*Math.sin(theta*9+p.y*.012-6*f)+16*Math.cos(a))
        if(y<150) y=86+64*Math.exp((y-150)/64)
        var alpha=Math.max(0,Math.min(1,u*12,(1-u)*10,(x+209)/65,(y-86)/46,(1016-y)/45))
        out[i*4]=x+236
        out[i*4+1]=y-10
        out[i*4+2]=(.52*Math.sin(a)+.21*Math.sin(theta*10+p.angle))*180/Math.PI
        out[i*4+3]=alpha*(.84-.35*f)*(.88+.12*Math.cos(a))
    }
    cache[index]=out
    return out
}
function particles(){ if(!motes.length) seedWind(); return motes }
function needsEyes(now) {
    var idle=now-last
    if(!start || now>=blink-50 || blink-now>7500) return true
    return lid>0 || Math.abs(gx-(idle>3000?-.35:tx))>.001 ||
        Math.abs(gy-(idle>3000?0:ty))>.001
}
// Merge adjacent strips with the same subpixel displacement.
function hairFrame(c,img,t) {
    var left = 0, offset = 0
    c.clearRect(0,0,350,1024)
    for (var x=5;x<=350;x+=5) {
        var k=x/350
        var dy=Math.round(4*k*k*(9*Math.sin(t*16-k*3)+4*Math.sin(t*28-k*4)))/4
        if (dy===offset && x<350) continue
        c.drawImage(img,1186+left,0,x-left,1024,left,offset,x-left,1024)
        left=x
        offset=dy
    }
}

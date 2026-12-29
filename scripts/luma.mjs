// Original layered scenery for the web campaign. Run node scripts/luma.mjs
// when changing the art. No scene construction in the browser or during sync.
import { writeFileSync, mkdirSync } from "node:fs";
const folder = new URL("../public/shore/luma/",import.meta.url);
mkdirSync(folder,{recursive:true});
let seed;
const roll=n=>Math.floor((seed=seed*16807%2147483647)/2147483647*n);
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join("");
const path=(d,fill,props="")=>'<path d="'+d+'" fill="'+fill+'" '+props+'/>';
const line=(d,stroke,w=2,props="")=>path(d,"none",'stroke="'+stroke+'" stroke-width="'+w+'" '+props);
const dot=(cx,cy,r,fill)=>'<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="'+fill+'"/>';
const group=(x,y,k,inner,ang=0)=>'<g transform="translate('+x+' '+y+') scale('+k+') rotate('+ang+')">'+inner+'</g>';
const use=(id,x,y,k=1,angle=0)=>group(x,y,k,'<use href="#'+id+'"/>',angle);
const grad=(id,colors)=>'<linearGradient id="'+id+'" x2="0" y2="1">'+colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="#'+c+'"/>').join("")+'</linearGradient>';
const fill=n=>"url(#"+n+")";
const black="#061622", iron="#102a39", white="#fff4be", copper="#dc9257", brass=fill("brass");
const glow=(x,y,r)=>dot(x,y,r,fill("glow"));
const light=(x,y,r)=>glow(x,y,r)+dot(x,y,Math.max(1,r/17),white);
function definitions(night) {
  return `<defs>
  ${grad("sky",night?["061329","103453","297182","edab72","293a53"]:["122338","4b536b","c37262","ffcb81","5a7880"])}
  ${grad("river",night?["32637a","10324c","061928"]:["956064","304357","0b2433"])}
  ${grad("brass",["ffefac","f3b967","a66039","ffc479","693b32"])}
  ${grad("oak",["915035","5a3331","1c202c"])}
  ${grad("lamp",["bd532d","ff9d37","fff4a8","ffb349","a93627"])}
  <radialGradient id="glow"><stop stop-color="#fff5ac" stop-opacity=".95"/><stop offset=".25" stop-color="#ffbf52" stop-opacity=".48"/><stop offset=".63" stop-color="#ff852c" stop-opacity=".14"/><stop offset="1" stop-color="#fc9330" stop-opacity="0"/></radialGradient>
  <radialGradient id="ceramic"><stop stop-color="#6c7573"/><stop offset=".68" stop-color="#c3a987"/><stop offset=".74" stop-color="#fae2ad"/><stop offset=".93" stop-color="#c59b75"/><stop offset="1" stop-color="#fff1bc"/></radialGradient>
  <g id="lantern">
    ${line("M-19-40Q-35-96 0-98T19-40",black,6)}
    <path d="M-39-36L-27 53H27L39-36Z" fill="url(#lamp)" stroke="#542f21" stroke-width="4"/>
    ${glow(0,8,121)}
    <path d="M-49-33L-35-46L-20-50L-12-66H12L20-50L35-46L49-33V-28H-49ZM-29 49H29L38 64V70H-38V64Z" fill="#13202b" stroke="#965332" stroke-width="3"/>
    ${line("M-33-29L-20 50M33-29L20 50M-10-28L-7 50M10-28L7 50",black,4)}
    ${line("M-47-33H47M-23-50H23M-32 58H32",copper)}
  </g>
  <g id="bird">${line("M-16-6Q-6-8 0 0Q5-10 15-12",iron,2.4)}</g>
  <g id="tree"><path d="M-5 0L-2-42L-32-37L-14-62L-27-58L-9-88L-17-85L0-133L11-92L7-93L24-65L12-69L36-34L3-42L5 0" fill="#081e2b"/></g>
  <g id="clock">
    <path fill="#102535" d="M-51 15V-92H-43V-194L-54-211H-42L-25-241V-277H-32L-9-300L0-379L8-300L34-277H26V-241L46-211H54L44-195V-92H52V15"/>
    <path fill="#1e4150" d="M-43-194H-20V0H-51V-92H-43ZM-45-211L-24-242H-11L-22-211M-31-279L-8-300H8L-11-279"/>
    <path fill="#d79e60" d="M-19-245V-264Q-13-279-7-264V-245ZM6-245V-264Q12-279 18-264V-245Z"/>
    ${line("M-53-208H53M-42-194H42M-42-107H42M-54-91H54M0-362V-377","#c5915c",3)}
    ${glow(0,-153,102)}${dot(0,-153,37,"#532f25")}${dot(0,-153,32,"#ffcf76")}${dot(0,-153,24,"#fff1ae")}
    ${repeat(12,i=>group(0,-153,1,line("M0-29V-24",black,2),i*30))}
    ${line("M-16-157L0-153L10-173M-5-124L-3-137L-9-142L-4-152",black,3)}
    ${repeat(4,i=>path("M"+(-32+i*19)+"-43v-24q4-11 8 0v24",copper))}
  </g>
  <g id="boat">
    <path fill="#060f1a" d="M-200-30L-138-15H128L207-37L177 5L122 16H-129L-177 6Z"/>
    <path fill="#2c3b42" d="M-136-16V-98H83V-58H129V-16Z"/>
    <path fill="#0b1c29" d="M-102-100V-144H-28V-101M-119-147H-12V-139H-119ZM-4-102L4-159H29V-102Z"/>
    <path fill="#fcb964" d="M-95-134h25v24h-25zm33 0h24v24h-24z"/>
    ${repeat(7,i=>path("M"+(-127+i*30)+"-87h21v34h-21z",i===3?"#5c5850":"#ffcf83"))}
    ${line("M-145-95H94M-189-21Q0 14 194-27",copper,4)}
    ${line("M-174-24V-52H-136M143-17V-135M184-33V-49H131M-83-146V-204M-84-200Q17-108 143-132",black,3)}
    ${path("M-83-198Q-103-204-134-191L-115-187L-133-172L-83-181","#cf553d")}
    ${light(143,-133,41)}${light(-83,-201,32)}${glow(-57,-71,83)}
    ${repeat(4,i=>line("M"+(-220+roll(100))+" "+(18+7*i)+"h"+(180+roll(210)),"#a4ced0",2,'opacity=".57"'))}
  </g>
  </defs>`;
}
function mountains(y,scale,color) {
  const d=repeat(46,i=>"L"+(i*38-45)+" "+(y-Math.floor(scale*(28*Math.sin(i/2)+40*Math.cos(i/4)+roll(54)))));
  return path("M-50 600"+d+"V600Z",color);
}
function town(y,night) {
  let blocks="";
  for(let x=-15;x<1620;) {
    const w=30+roll(63), h=40+roll(90), roof=14+roll(40), wall=["#182f41","#214052","#14283c","#1a3843"][roll(4)];
    let windows="";
    for(let i=8;i<w-10;i+=14) for(let j=14;j<h-10;j+=20) {
      windows+=path("M"+i+" "+j+"h6v10h-6Z",roll(10)<(night?2:6)?["#f0aa59",white,"#ff9451"][roll(3)]:black);
    }
    const house=path("M0 0H"+w+"V"+h+"H0Z",wall)+path("M0 0L"+Math.floor(w*.4)+" -"+roof+"L"+w+" 0Z",wall)+
      path("M"+(w-12)+" 0h12v"+h+"h-12",iron)+line("M-3 1L"+Math.floor(w*.4)+" -"+roof+"L"+(w+4)+" 1",black,7)+
      line("M-5 0L"+Math.floor(w*.4)+" -"+(roof+4),night?"#568298":"#ce936c",2)+path("M9-6v-34h7v30",iron)+windows;
    blocks+=group(x,y-h,1,house); x+=w-4;
  }
  return blocks;
}
function viaduct(train) {
  return group(0,train?446:470,1,
    repeat(10,i=>group(i*176,0,1,path("M-16 171V0H163V171H148V106A66 76 0 0 0 16 106V171Z","#142d3c")+
    line("M14 171V104A68 79 0 0 1 150 104V171", "#905541",3)+path("M-22 60H20V68H-22ZM-20 160H20V175H-20Z",black)))+
    line("M0 0H1600M0 12H1600",black,8)+line("M0-12H1600","#1c3540",3)+
    repeat(62,i=>line("M"+26*i+" 0v-12",black,2))+
    (train?group(1210,-6,1,repeat(5,i=>group(-183*i-199,0,1,path("M0 0V-73H177V0",black)+line("M0-68H177M0-20H177",copper,3)+repeat(7,j=>path("M"+(8+j*24)+"-55h15v25h-15Z",white))))+
      path("M-10 0V-93H64V-59H126V-114H151V-58H173V-15L199 0",black)+path("M1-78H49V-49H1Z",white)+light(176,-40,87)+
      repeat(14,i=>dot(132-i*38,-123-8*i-roll(25),17+3*i,"#40546a99"))):""));
}
function background(name) {
  const night=["night","boat","table","chair","gift","reach"].includes(name);
  const x=name==="night"?944:1190,y=name==="night"?196:272;
  const train=name==="train";
  const waterline=train?620:540;
  return definitions(night)+
    path("M0 0H1600V736H0Z",fill("sky"))+
    repeat(165,()=>dot(roll(1600),roll(340),roll(3)*.51+.4,"#ffefcc99"))+
    glow(x,y,360)+dot(x,y,night?83:117,white)+
    repeat(24,()=>group(roll(1500),164+roll(235),1,path("M0 0l82-2 24-7 50-2 31 4 131 7Z","#ffdbb724")))+
    mountains(420,1.55,night?"#37566b":"#935766")+mountains(460,1.15,night?"#23455b":"#57415a")+
    repeat(6,i=>use("bird",797+i*35,212+roll(78),.5+roll(7)*.1,roll(35)-18))+
    repeat(48,()=>path("M"+roll(1600)+" 550v-"+(80+roll(143))+"h"+(12+roll(38))+"V550",night?"#214159":"#443e57"))+
    use("clock",name==="night"?1280:982,505,.84)+
    (name==="night"?group(704,396,1,path("M0 118V0H180V118Z",iron)+line("M90-51V-9M68-30H112",white,12)+
      repeat(10,i=>path("M"+(15+16*i)+" 14h6v13h-6",white))):"")+
    town(519,night)+(name==="night"?path("M0 400H1600V539H0Z","#09192aaa"):"")+line("M0 528H1600",black,25)+
    (name==="night"?"":repeat(30,i=>light(14+53*i,513,roll(20)+8)))+
    (train?viaduct(true):"")+
    path("M0 "+waterline+"H1600V940H0Z",fill("river"))+
    repeat(350,()=>line("M"+roll(1600)+" "+(waterline+roll(350))+"h"+(5+roll(115)),["#fcf2bf40","#07182880","#78bac13b"][roll(3)],1+roll(5)))+
    repeat(60,i=>line("M"+(x-116+roll(118))+" "+(waterline+4*i)+"h"+(22+roll(100)),"#ffcc7b80",roll(4)+1))+
    (train || name==="reach"?"":use("boat",name==="boat"?1090:767,name==="boat"?672:614,name==="boat"?1.24:.45))+
    (train?repeat(22,()=>use("tree",810+roll(780),990,.5+roll(20)/10)):"");
}
function table() {
  const ellipse=(x,y,rx,ry,c)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'"/>';
  return path("M0 0H717V560H1600V940H0Z",black)+
    line("M760 0V569M1431 0V568M750 135H1600",black,26)+
    line("M713 555H1600","#7f4730",10)+
    path("M1390 800V460Q1350 395 1210 438L1180 470V820H1214V492L1350 481V812Z","#231c23")+
    line("M1237 480V736M1274 480V710M1310 480V699",black,14)+
    path("M0 642L1600 579V940H0Z",fill("oak"))+
    repeat(8,i=>line("M0 "+(667+i*56)+"l1600-59","#341d25",3))+
    glow(947,631,393)+use("lantern",940,518,1.47)+
    ellipse(1218,754,236,63,"#281f26")+ellipse(1198,727,217,60,"#735348")+
    ellipse(1198,717,222,60,fill("ceramic"))+ellipse(1198,716,154,40,"#e8c99e")+
    line("M926 728l-45 82M927 733l19-41M929 732l4-45M928 733l-8-42",brass,6)+
    group(1468,640,.9,path("M-74 0Q-90-82-17-82H50Q146-39 77 17L-36 32Z","#d48745")+
    line("M-47-70Q-12-54-16-26M-8-82Q31-63 25-35M28-82Q71-66 66-41","#ffe0a2",9))+
    repeat(20,()=>dot(1370+roll(139),683+roll(70),roll(3)+1,"#e3ac72"));
}
function jetty() {
  return path("M850 740L1600 605V940H360Z",fill("oak"))+
    repeat(13,i=>line("M"+(740+i*80)+" "+(760-i*15)+"l97 180","#231e27",5))+
    line("M860 739L1600 606",copper,4)+
    repeat(3,i=>group(950+i*305,693-i*57,1,path("M-25 45V-126L25-130V39",black)+line("M-24-126H24",copper,4)))+
    line("M944 601q130 92 315-59T1580 487",black,9)+use("lantern",1254,457,1.07);
}
function keys() {
  return line("M558-39Q1070 421 1600-39",black,10)+
    repeat(7,i=>{
      const x=775+i*103, y=191-Math.pow((x-1076)/34,2);
      const len=[135,174,121,211,154,111,164][i];
      return group(x,y,1,line("M0-9V49",black,4)+glow(0,82,61)+
        line(i%2?"M0 44L33 79L0 114L-33 79Z":"M0 48a30 30 0 1 0 .1 0",brass,10)+
        path("M-7 105h15v"+len+"h-15zM7 "+(len+58)+"h28v18H24v9h11v14H7Z",brass)+
        line("M-13 120H13M-13 131H13M-14 "+(len+44)+"h28","#f2c07d",5)+dot(0,78,8,white),[9,-3,8,0,3,-4,-12][i]);
    });
}
function foreground(name) {
  if(name==="table") return table();
  if(name==="train") return "";
  if(name==="keys") return keys();
  if(name==="chair") return path("M0 0H750V514H1600V940H0Z",black)+line("M1320 0V520M740 175H1600",iron,23)+
    group(1160,709,1,path("M-121 2L-167-278Q-141-383 21-365L120-148V10Z","#275457")+
      path("M-62-29L133-104L251-49L182 13L-75 40Z","#386260")+
      line("M-86 2L-115 180M178-24L213 174M-142-180L86-132L99-11",copper,12)+
      line("M-154-259Q-96-329 14-334L87-139L-80-90Z","#8b865d",4)+
      repeat(9,i=>dot(-105+i%3*49+Math.floor(i/3)*18,-244+Math.floor(i/3)*47,6,"#153442"))+
      line("M-130-199L88-145L133-151","#f4b77a",9)+
      line("M243-523V-255",white,4)+dot(243,-247,14,brass)+light(243,-239,35));
  if(name==="boat") return path("M0 0H663V940H0ZM1530 0H1600V940H1530Z",black)+line("M0 786H1600",black,68)+use("lantern",1480,681,1.13);
  if(name==="night") return path("M0 0H690V940H0ZM1490 0H1600V940H1490ZM0 684H1600V940H0Z",black)+
    line("M706 0V700M1500 0V700M690 115H1500",iron,29)+line("M672 685H1600","#606267",5)+
    group(1083,670,1,repeat(3,i=>{
      const x=[-94,5,85][i], y=[-253,-346,-234][i];
      return line("M0-110Q20-188 "+x+" "+y,"#426a5a",5)+group(x,y,1,
        repeat(13,k=>group(0,0,1,path("M0 0Q-30-45 0-55Q28-38 0 0",k%3?"#c6703d":"#f4b24e"),k*360/13))+dot(0,0,22,"#492e34"));
    })+path("M-24-155V-113Q-107-48-50 7H52Q99-60 25-110V-155Z","#0d3544")+
      line("M-26-155H26M-56-28Q-63-61-39-87M-65-43H58","#8bafb0",4));
  if(name==="festival" || name==="gift") return jetty()+
    line("M396-38Q1080 382 1603 65",black,6)+
    repeat(11,i=>{
      const t=(i+1)/12;
      return use("lantern",Math.round((1-t)**2*396+2*t*(1-t)*1080+t*t*1603),Math.round((1-t)**2*-38+2*t*(1-t)*382+t*t*65+33),.32+roll(12)*.01);
    });
  if(name==="letter" || name==="seal") return jetty()+group(1084,565,1,
    path("M-166-93H181V107H-166Z","#472733")+path("M-166-106H181V94H-166Z","#ebc695")+
    line("M-165-105L10 19L180-105M-166 94L-39-13M180 94L56-13","#a16b4a",4)+
    dot(10,17,40,"#912c24")+dot(10,14,30,"#be4631")+line("M-10 12l20-13 20 13-20 18z","#faad67",4),-12);
  return jetty()+group(1030,583,.95,
    path("M-197-84H193V-19Q153 4 193 28V88H-197V28Q-164 4-197-19Z","#f2d098")+
    line("M-163-62H162V64H-163Z", "#865037",3)+line("M42-83V87","#714439",3,'stroke-dasharray="6 7"')+
    '<text x="-132" y="-14" font-family="serif" font-size="26" fill="#512b23">TEREN</text><text x="60" y="34" fill="#a1372c" font-family="serif" font-size="86">41</text>'+
    line("M-125 24H-6M-125 34H-47","#92623a",4),-9);
}
for (const name of ["gift","night","boat","keys","festival","ticket","letter","chair","train","table"]) {
  seed=3209;
  const output='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="940" viewBox="0 0 1600 940">'+background(name)+foreground(name)+'</svg>';
  writeFileSync(new URL(name+".svg",folder),output);
}

// Separate plates let the ferry cross the water without moving the shore.
seed=9381;
const reach=background("reach")+
  path("M1390 615L1600 583V621L1390 648Z",black)+
  repeat(4,i=>group(1411+i*59,612-i*9,1,
    line("M0-31V67",black,17)+line("M-9-31H8",copper,4)))+
  line("M1411 582Q1439 609 1470 573T1529 565",black,5)+
  use("lantern",1561,517,.71)+
  path("M0 591L77 570L60 556L126 531L163 594L195 613L0 665Z",iron)+
  repeat(6,i=>use("tree",i*24,568+roll(30),.69+roll(9)*.1));
const banks=path("M-1130 0H2730V736H-1130Z",fill("sky"))+
  repeat(160,()=>dot(roll(3850)-1130,roll(350),.4+roll(3)*.51,"#ffefcc99"))+
  path("M-1130 540H2730V940H-1130Z",fill("river"))+
  repeat(360,()=>line("M"+(roll(3850)-1130)+" "+(540+roll(350))+"h"+(5+roll(115)),"#9acab939",1+roll(4)))+
  path("M-1130 290L-871 356L-652 252L-572 368L-424 306L-229 394L-146 362L0 404V540H-1130Z M1600 385L1711 355L1777 380L2111 252L2317 350L2436 249L2730 390V540H1600Z","#294956");
const frame=path("M-1120 460Q-270 475 21 527L70 646L-490 728L-1130 760Z",iron)+
  repeat(32,i=>use("tree",16-i*37,555+roll(40),1.2+roll(16)*.14))+
  path("M1592 455L1680 405L1840 508L2160 270L2730 436V612L1592 624Z",iron)+
  repeat(28,i=>use("tree",1740+i*37,561+roll(35),1.2+roll(11)*.12))+
  path("M1600 584L2730 476V755L1600 624Z",black)+
  line("M1600 584L2730 476",copper,4)+
  path("M1792 574V304L1758 322L1997 159L2241 268H2200V568Z",black)+
  line("M1790 350L2010 240L2204 329M1790 375L2010 264L2204 353","#315265",7)+
  repeat(5,i=>group(1830+68*i,419,1,path("M0 0h44v73H0Z",fill("lamp"))+
    glow(20,35,114)+line("M21 0V73M0 24H44",black,6)))+
  line("M-1010 437Q-532 633-108 495V863M-130 472H-86",black,18)+use("lantern",-108,420,1.3)+
  path("M-1140 612L-194 727L-9 957H-1140Z",fill("oak"))+
  repeat(12,i=>line("M"+(-1086+80*i)+" 980l-246-314",black,7))+
  line("M-1049 304Q-393 553-108 353M1661 318Q2127 519 2712 317",black,7)+
  repeat(6,i=>use("lantern",1660+169*i,366+Math.floor(Math.sin(i*.52)*92),.56));
for(const [id,view,layer] of [["reach","-1120 152 3840 788",banks+reach+frame],
  ["ferry","-245 -250 490 310",definitions(true)+use("boat",0,0)]]) {
  writeFileSync(new URL(id+".svg",folder),'<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+view+'">'+layer+'</svg>');
}

// Three visual epilogues. The same hand-drawn map can be found in each.
function sketch(x,y,k,angle){
  return group(x,y,k,
    path("M-182-71L-60-89L31-68L160-96L173 84L51 100L-65 76L-182 103Z","#fce2ac")+
    path("M-60-89L31-68L51 100L-65 76Z","#e8bd83")+
    line("M-169-49L-53 40L23 10L145 50M-122 64L-49-32L18-12L109-50M-36 60L-16-47M108-61L65 67","#a77a57",5)+
    line("M-170 24Q-129 43-113 6T-13 12T94-10L153-41","#40757a",13)+
    line("M86-34L131-2M125-41L91 3","#ad3030",10)+
    dot(-112,3,9,"#843030"),angle);
}
function glass(x,y,k){
  return group(x,y,k, path("M-43-107L-32 0Q0 14 32 0L43-107Z","#84ccc559")+
    path("M-38-59L-30-5Q3 4 30-5L37-59Z","#badad177")+
    line("M-43-107L-32 0Q0 14 32 0L43-107M-43-107Q0-123 43-107Q0-91-43-107M-36-58Q-2-45 37-58","#ffe6ad",4)+
    line("M-28-89L-22-20M21-88L18-61",white,5));
}
function desk(){
  return path("M0 0H746V940H0ZM1509 0H1600V940H1509Z",black)+
    line("M733 0V605M1030 0V601M1530 0V602M749 180H1529",iron,26)+
    path("M0 608L1600 564V940H0Z",fill("oak"))+repeat(7,i=>line("M0 "+(664+48*i)+"l1600-46","#231d2b",3));
}
function book(){
  return group(1149,700,1,path("M-280-71L-8-100L236-62L300 79L19 67L-280 129Z","#371d27")+
    path("M-270-103L-25-123L-5-106Q30-130 257-92L292 43Q116 18 2 62Q-28 29-265 99Z","#f3d9a1")+
    line("M-5-106L2 60M-253-73L-35-88M22-84L241-68","#945336",5)+
    repeat(5,i=>line("M-249 "+(i*25-46)+"l206-20M34 "+(i*17-59)+"l194 16","#ab7752",2))+
    repeat(4,i=>line("M-222 "+(i*24-49)+"q25-24 13-9t34-4l22 4 24-9 5 5 23-10","#243f47",4))+
    group(100,-12,1,path("M-12-127H12V94L0 127L-12 94Z","#d99948")+line("M0-127V94","#f5c27e",8)+line("M-11-104H11",iron,10)+path("M-6 112H6L0 127Z",inkColor),48),-7);
}
const inkColor="#20313c";
function ending(name) {
  if(name==="quiet") return desk()+line("M1360 0V367",black,9)+
    group(1360,350,1,glow(0,0,188)+path("M-106-11L-26-96H26L106-11Z",iron)+line("M-110-12H110",copper,7)+dot(0,0,13,white))+
    sketch(1075,676,1.1,-13)+glow(1360,616,153)+glass(1299,626,1.22)+glass(1420,668,1.36);
  if(name==="shift") return jetty()+path("M1600 517L621 644L507 940H1600Z",fill("oak"))+
    repeat(6,i=>line("M641 "+(669+i*62)+"l959-104","#372b2c",4))+
    sketch(997,668,1.08,-23)+book()+use("lantern",1454,553,1.4);
  return foreground("chair")+sketch(1151,649,.7,1)+
    line("M1403 467V721",white,6)+group(1403,757,1,glow(0,0,114)+
      line("M0-36A35 48 0 1 1-1-36","#ebb974",11));
}
for(const name of ["quiet","shift","wait"]) {
  seed=2713;
  const plate=background(name)
    .replace("#122338",({quiet:"#0b2f48",shift:"#1f244c",wait:"#224958"})[name])
    .replace("#4b536b",({quiet:"#317e92",shift:"#755174",wait:"#549c9e"})[name])
    .replace("#c37262",({quiet:"#b9cbb4",shift:"#d57b59",wait:"#96c2ad"})[name]);
  writeFileSync(new URL(name+".svg",folder),'<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="940" viewBox="0 0 1600 940">'+plate+ending(name)+'</svg>');
}

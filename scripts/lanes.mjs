// Three streets behind the post routes. Coordinates match the stops in app/lanes.js.
import {mkdirSync,writeFileSync} from "node:fs";
const folder="public/shore/lanes";
mkdirSync(folder,{recursive:true});
const rep=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join("");
const path=(d,c,s="none",w=1)=>`<path d="${d}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`;
const line=(d,c,w)=>path(d,"none",c,w);
const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const group=(x,y,k,inside,rot=0)=>`<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})">${inside}</g>`;
const ink="#092332",dark="#113a41",aqua="#296065",mint="#6ca090",gold="#f6bc68",rust="#b95737",sand="#ffe3a2",wood="#794331";
const bulb=(x,y,r)=>dot(x,y,r*9,"url(#glow)")+dot(x,y,r,gold)+dot(x,y,r*.68,"#fff9c6");
const windowPane=(x,y,k)=>group(x,y,k,rect(0,0,66,100,ink,7)+rect(6,6,54,86,"url(#light)",4)+line("M33 5v90M5 38h56",dark,5)+rect(-7,95,80,7,wood));
const city=rep(20,i=>group(i*58-20,210+i*63%109,1,
 rect(0,0,58,250,i%2?"#838c78":"#72918a")+path("M-8 1L24 -32L60 1Z","#566f70")+rect(36,-31,10,20,"#566f70")+rep(3,j=>rect(5+j*18,16,8,21,j===i%3?sand:"#557676"))));
const water=rect(0,324,1100,256,"url(#water)")+rep(130,i=>rect(i*173%1099,333+i*59%239,8+i%6*7,1+i%3,i%4?"#acded243":"#ffd08e9b",2));
const note=(x,y,k,r)=>group(x,y,k,rect(-39,-50,78,100,"#693824",3)+rect(-33,-45,66,90,sand)+rep(6,i=>rect(-23,-26+i*10,i%2?45:33,3,wood,1))+dot(14,27,9,rust),r);
const stool=(x,y,k)=>group(x,y,k,rect(-47,0,94,12,wood)+line("M-37 12l-6 69M37 12l7 69",ink,11)+rect(-47,0,94,4,gold));
const festoon=(x,y,k)=>group(x,y,k,line("M0 0Q300 190 600 0",ink,4)+rep(11,i=>{let t=(i+1)/12;return bulb(t*600,380*t*(1-t)+7,6)}));
const fruit=(x,y,k)=>group(x,y,k,rep(16,i=>dot(i%6*17+Math.floor(i/6)*6,0-Math.floor(i/6)*12,10,[gold,rust,"#cad962"][i%3]))+path("M-15 -4H104L90 39H-6Z",wood)+rect(-17,-6,122,8,"#cd8750")+rect(-8,14,103,4,"#bc7643"));
const bg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1100 580">
<defs>${[["sky","#386976","#ef9b6b","#ffe7a4"],["water","#8db1a2","#26646c",ink],["light","#fff6ad","#f7a94c","#ab4535"],["floor","#d59c62","#76504a","#182433"]].map(([id,a,b,c])=>`<linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset=".56" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`).join("")}
<radialGradient id="glow"><stop stop-color="#ffce6b" stop-opacity=".85"/><stop offset="1" stop-color="#ff9533" stop-opacity="0"/></radialGradient></defs>`+
rect(0,0,1100,360,"url(#sky)")+dot(723,190,196,"url(#glow)")+dot(723,190,62,"#fff7c0")+
rep(5,i=>group(420+49*i,147-i*47%80,1-i*.1,line("M-14 -7Q-5 -7 0 0Q5 -10 15 -10",dark,3)))+city;
const awning=group(0,0,1,rep(10,i=>path(`M${i*48} 65h48l39 106q-25 46 -55 0l-39 -106Z`,i%2?"#e1ac68":rust))+line("M0 66H490",ink,12));
const market=rect(0,357,1100,223,"url(#floor)")+rep(95,i=>rect(i*97%1100,367+i*73%212,36+i%5*11,4,i%2?"#ecb87c55":"#2c233855",2))+
path("M0 0H415V375L0 462Z",dark)+rep(4,i=>windowPane(i*115,23,1.08))+
rect(490,88,209,309,aqua)+path("M470 90L599 16L724 90Z",ink)+windowPane(527,121,1.84)+rect(561,117,129,161,wood,6)+note(603,192,1.15,-7)+note(648,222,.86,9)+
path("M820 0H1100V482L807 392Z",ink)+rep(9,i=>rect(815+i*36,101,32,325,i%2?"#7a3028":"#9d402b"))+
path("M930 141Q948 286 851 465H1019Q908 290 938 141",ink)+line("M808 293Q850 320 906 304M963 317Q1032 330 1100 298",gold,8)+stool(936,369,.84)+
rect(22,104,23,406,ink)+rect(433,105,19,322,ink)+awning+group(747,-49,1.15,awning,-6)+
festoon(332,13,1.09)+festoon(-152,-50,1.2)+
rect(45,397,385,141,wood)+rep(6,i=>rect(55,412+i*22,369,6,ink))+rect(23,382,426,19,"#cc8550")+
fruit(59,351,.92)+fruit(355,358,.78)+fruit(32,463,1.67)+
line("M249 385V220M133 249H365",gold,9)+dot(249,220,15,gold)+rep(2,i=>group(148+i*201,247,1,line("M-49 90L0 0L49 90",gold,3)+path("M-53 90H53Q0 154 -53 90",gold)))+
fruit(816,463,1.2)+fruit(1000,498,1.75)+fruit(950,540,1.6);
const pole=(x,y,k)=>group(x,y,k,rect(-13,-12,26,220,ink,6)+rect(-14,-10,28,8,wood,4)+rep(3,i=>rect(-15,8+i*7,30,5,"#ac8159",3)));
const hull=(x,y,k,c)=>group(x,y,k,path("M-163 0Q0 36 148 -24L109 45Q-79 62 -127 40Z",c,ink,4)+line("M-163 0Q0 36 148 -24",gold,6)+rep(4,i=>rect(i*43-98,22,25,11,ink,5)));
const dock=water+
group(408,128,.87,path("M-39 218L-21 0H21L39 218Z",sand)+path("M-31 125L-26 67H26L31 125Z",rust)+rect(-30,-44,60,55,ink)+rect(-20,-38,40,33,gold)+path("M-38 -44L0 -78L38 -44Z",rust)+bulb(0,-22,13))+
group(653,266,.77,rect(-95,-33,144,63,dark)+rect(-71,-89,38,61,rust)+rep(4,i=>rect(-77+i*31,-24,24,21,gold))+line("M75 -105V18M-114 -10L75 -105L143 -8",ink,4)+hull(1,33,1.3,ink))+
line("M0 25H226L420 71L244 71L104 24M60 395L95 20L133 395M322 63V193",dark,12)+
path("M797 136L984 7L1120 75V424L797 386Z",dark)+path("M760 155L975 3L1120 72",ink,wood,12)+rep(10,i=>rect(815+i*31,155,8,234,ink))+windowPane(854,132,1.72)+bulb(909,211,12)+festoon(330,3,1.17)+
path("M0 278L315 336L0 574Z",wood)+rep(10,i=>line(`M0 ${288+i*30}l${285-i*28} ${56-i*6}`,ink,5))+
pole(161,187,1.3)+pole(284,209,1)+line("M130 212Q204 311 293 215",gold,6)+note(218,266,1.3,9)+
hull(540,373,1.09,rust)+hull(755,456,1.38,dark)+hull(343,465,.86,aqua)+
path("M0 538L1100 479V580H0Z",wood)+rep(22,i=>line(`M${i*53} ${541-i*3}l-24 110`,ink,4))+pole(61,395,1.12)+pole(1031,372,1.6)+line("M48 424Q530 659 1032 411",ink,13);
const leaves=(x,y,k)=>group(x,y,k,rep(19,i=>group(0,0,1+(i*7%11)*.1,path("M0 0Q-48 -37 0 -98Q25 -45 0 0",[ink,dark,aqua,"#477960"][i%4]),i*49%188-93)));
const glass=water+rect(0,0,1100,363,"#91eac137")+rect(0,366,1100,214,"url(#floor)")+
rep(8,i=>group(i*155-25,0,1,line("M0 374V161Q0 65 78 8Q155 65 155 161V374M78 8V369",dark,7)+line("M24 153L57 103M24 186L60 129","#ffffff55",5)))+
line("M0 171H1100M0 295H1100M0 363H1100",dark,10)+
path("M666 0H892L623 580H116Z","#ffed9f35")+
rep(10,i=>line(`M${i*130} 580L${424+i*30} 368`,wood,3))+
leaves(1000,361,1.3)+leaves(308,385,.82)+
line("M174 472Q226 288 121 130M196 323L276 193",wood,22)+leaves(137,197,1.3)+leaves(211,233,1.08)+leaves(92,255,1.04)+
rep(23,i=>dot(27+i*113%267,111+i*39%171,10+i%6,"#fbd358"))+
path("M103 401H265L239 525H126Z",rust)+rect(87,389,192,21,wood)+
stool(501,407,2.38)+note(485,370,1.16,-21)+
group(850,306,1,line("M-62 180L0 -10L73 180",ink,14)+dot(0,0,99,wood)+dot(0,0,93,gold)+dot(0,0,85,aqua)+dot(0,0,76,"#a4d8c6")+line("M-63 35L34 -62M-19 62L59 -16",sand,9)+bulb(44,-39,9))+
leaves(0,591,1.7)+leaves(306,620,.88)+leaves(1100,543,1.86)+leaves(827,666,1.14);
for(const [id,body] of Object.entries({market,dock,glass}))writeFileSync(folder+"/"+id+".svg",(bg+body+"</svg>").replace(/(fill|stroke)="(#[a-f0-9]{6})([a-f0-9]{2})"/gi,(_,attr,c,hex)=>attr+'="'+c+'" '+attr+'-opacity="'+(parseInt(hex,16)/255).toFixed(2)+'"'));

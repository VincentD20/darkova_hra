// Album-style portrait miniatures, generated once for the dialogue buttons.
import {mkdirSync,writeFileSync} from "node:fs";
const folder=new URL("../public/shore/faces/",import.meta.url);
mkdirSync(folder,{recursive:true});
const ink="#142635",gold="#ffcf78",cream="#fff0bd";
const p=(fill,d)=>'<path fill="'+fill+'" d="'+d+'"/>';
const s=(stroke,w,d)=>'<path fill="none" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" d="'+d+'"/>';
const e=(fill,x,y,rx,ry=rx)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'"/>';
const ring=(x,y,r,c=ink,w=3)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="none" stroke="'+c+'" stroke-width="'+w+'"/>';
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join("");
const star=(x,y)=>'<path transform="translate('+x+' '+y+')" d="M0-12L4-3L11 0L3 3L0 12L-4 3L-12 0L-3-3Z" fill="'+cream+'"/>';
const glasses=(c=ink)=>ring(81,112,18,c)+ring(139,112,18,c)+s(c,3,"M99 110Q110 103 121 110M63 108L54 104M157 108L166 104");
const cap=(color)=>p(color,"M44 76L34 50Q113-17 185 50L172 78Z")+
  p(ink,"M45 71Q102 51 174 70Q200 101 105 85Q25 99 45 71")+
  s(gold,4,"M46 69Q103 49 173 68")+star(110,44);
const curl=(c)=>repeat(12,i=>e(c,110+55*Math.cos(i*.32),97-54*Math.sin(i*.32),22));
const faces={
  iva:["#467685","#f0b381","#d2d3bb","#173e54","#ae4b39",
    e("#bac4bb",158,61,34)+e("#afb6b4",110,94,67,62),
    p("#e5e2ce","M46 112Q26 39 113 36Q179 36 173 103L150 82Q167 105 113 68Q97 92 66 91L54 117Z")+
    s("#b4bdb6",4,"M55 86Q87 83 105 63M116 54Q138 74 157 74")+
    p("#a8473e","M48 81L29 69Q38 3 114 14Q165 11 185 62L171 85Q126 40 48 81")+
    s("#ffbe6b",4,"M43 69Q114 25 176 69")+glasses("#584039")+s("#b36d52",2,"M65 131l7-1M146 132l8 3")],
  seal:["#2c5359","#c37a54","#342a38","#273654","#dac79b",
    e("#342a38",110,96,66,74),
    p("#342a38","M53 109L69 133L89 140L110 132L132 140L155 132L168 108L162 154L133 179L91 179L58 151Z")+
    p("#76565a","M59 128L82 155L107 173L67 158Z")+s("#dab396",2,"M145 166l10-17M151 160l9-16")+
    p("#e5a078","M91 150L110 144L130 149L112 157Z")+cap("#334967")],
  office:["#933f40","#a9563e","#261e2d","#166875","#ffa953",
    curl("#261e2d")+e("#261e2d",154,140,43)+e("#261e2d",62,140,40),
    repeat(5,i=>e("#372536",62+18*i,66+10*Math.cos(i*.8),17))+
    p("#116473","M38 52Q48 34 88 26L149 9L192 40L189 60L130 68L51 58Z")+
    s("#e3aa55",4,"M51 57L140 68L178 62")+p(ink,"M52 56L151 65L185 55Q194 89 130 77Z")+
    s(cream,3,"M99 36l14 7 15-12M96 32l33-6v18l-33 6Z")+ring(49,135,10,gold)+ring(171,135,10,gold)],
  garden:["#427b6b","#f1a767","#793a2d","#ae513e","#f4cd8a",
    e("#763729",110,93,67)+e("#763729",144,38,33),
    p("#8c3c28","M48 103V65Q98 8 162 55L173 104Q143 94 134 72Q117 91 77 88L60 108")+
    p("#f1cf88","M39 88Q27 8 127 26L156 7L150 30L187 22L151 49L175 92Q129 32 39 88")+
    repeat(6,i=>e("#ce6840",57+i*18,53-10*Math.sin(i*.6),4))+
    s("#f9e4c2",5,"M54 102l9-4M61 108l7-3")+repeat(3,i=>e("#9c4a35",75+6*i,127+4*(i%2),1.6))],
  mine:["#8f5446","#c88054","#202235","#204655","#ad603c",
    e("#202235",105,97,68,80)+e(ink,48,154,31),
    p("#202235","M45 126L31 75L48 37L90 13L122 27L169 19L193 54L171 125L149 73L126 89L133 66L61 100Z")+
    s("#bb6e40",13,"M36 55L179 58")+[76,141].map(x=>e("#133444",x,54,24)+ring(x,54,23,gold,5)+ring(x,54,17,"#78b6b4",2)+s("#8dc6c0",4,"M"+(x-12)+" 56l10-11")).join("")+
    s("#804935",3,"M147 117l6 18")+e(gold,48,131,5)],
  chair:["#43668a","#ebb08b","#392433","#116c69","#eab358",
    p("#392433","M22 168L43 62Q50 22 107 16Q177 7 181 94L201 159L167 179L101 173L48 170Z"),
    p("#4e2d34","M36 118L39 66Q42 18 105 18Q174 10 177 88L169 130L141 77L135 96L122 73Q102 98 50 91Z")+
    s("#9f6260",4,"M65 58Q83 34 121 36")+s(gold,5,"M140 47l24 26M151 44l17 19")+
    ring(50,132,7,gold,2)+ring(171,132,7,gold,2)],
  portrait:["#795577","#e09a69","#d4c6a9","#183e54","#c34f39",
    e("#d7cdb5",142,37,33)+e("#d4c6a9",110,90,66),
    p("#ddd2b6","M47 125Q26 58 76 41Q97 20 138 31Q185 45 169 126L155 97L118 66Q88 95 59 100Z")+
    glasses()+star(59,199)],
};
function head(id,[sky,skin,hair,coat,collar,back,front]){
  const smile=id==="portrait" || id==="garden" || id==="office";
  return e(sky,110,110,110)+e("#ffdf951f",86,90,90)+back+
    p(coat,"M10 230Q16 172 83 159H143Q196 165 211 230Z")+
    p(skin,"M86 147H135V180L110 198L86 177Z")+
    p(collar,"M56 172L81 155L111 181L138 157L165 173L144 205L111 182L85 205Z")+e(gold,110,208,4)+
    e(skin,48,116,11,15)+e(skin,172,116,11,15)+
    p(skin,"M49 103Q45 50 110 46Q180 42 170 109Q167 161 110 173Q48 162 49 103Z")+
    p("#6e293222","M48 104Q71 161 130 165L110 173Q50 166 48 104")+
    e("#a43b374b",71,132,12,6)+e("#a43b374b",148,132,12,6)+
    s(hair==="#d4c6a9"?"#87746a":hair,4,id==="seal"?"M70 94l21 6M129 100l21-6":"M71 97q9-6 18-3M130 94q10-3 19 3")+
    (id==="portrait"?s(ink,4,"M73 114q8-11 16 0M130 114q8-11 16 0"):e(ink,82,112,4,7)+e(ink,138,112,4,7))+
    s("#a3573d",2.5,"M109 118l-4 10 7 2")+
    s(ink,3.8,smile?"M98 143q12 13 24 0":"M100 146q10 3 20-2")+front;
}
const harmony=e("#0a3446",110,110,110)+ring(110,110,79,"#3e8385",2)+ring(110,110,60,"#79beb4",1)+
  repeat(7,i=>'<g transform="rotate('+i*360/7+' 110 110)">'+ring(110,42,10,gold,4)+s(gold,4,"M110 52V72M110 65h7")+'</g>')+
  p("#75dfc5","M63 110Q110 64 157 110Q110 156 63 110")+e(ink,110,110,17)+star(110,110);
for(const id of [...Object.keys(faces),"debate"]) {
  const img=id==="debate"?harmony:head(id,faces[id]);
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 220"><clipPath id="frame"><circle cx="110" cy="110" r="108"/></clipPath><g clip-path="url(#frame)">'+img+'</g>'+ring(110,110,108,gold,3)+'</svg>';
  writeFileSync(new URL(id+".svg",folder),svg.replace(/fill="(#[0-9a-f]{6})([0-9a-f]{2})"/g,
    (_,hex,alpha)=>'fill="'+hex+'" fill-opacity="'+(parseInt(alpha,16)/255).toFixed(2)+'"'));
}

import { memo } from "react";

const night="#091e30", navy="#113346", teal="#245665", brass="#d69158", honey="#ffd789", cream="#fff2b5", red="#ab4934";
const many=(n,fn)=>Array.from({length:n},(_,i)=><g key={i}>{fn(i)}</g>);
function Lamp({x,y,r=4,id}) {
  return <g transform={`translate(${x} ${y})`}>
    <circle r={r*7} fill={`url(#${id}-glow)`}/><circle r={r} fill={cream}/>
  </g>;
}
function Town({id,k}) {
  return <>
    <defs>
      <linearGradient id={id+"-sky"} x2="0" y2="1">
        <stop stopColor={["#1b385b","#397281","#101937"][k]}/>
        <stop offset=".58" stopColor={["#c36967","#ef9b58","#745880"][k]}/>
        <stop offset="1" stopColor={["#ffe69f","#fff0ae","#ee926f"][k]}/>
      </linearGradient>
      <linearGradient id={id+"-river"} x2="0" y2="1">
        <stop stopColor="#629098"/><stop offset="1" stopColor={night}/>
      </linearGradient>
      <radialGradient id={id+"-glow"}>
        <stop stopColor="#ffbe54" stopOpacity=".84"/><stop offset="1" stopColor="#ffa443" stopOpacity="0"/>
      </radialGradient>
    </defs>
    <rect width="520" height="222" fill={`url(#${id}-sky)`}/>
    {many(30,i=><circle cx={i*139%510} cy={i*i*11%100} r={i%3===0?1.1:.6} fill={cream} opacity=".7"/>)}
    <circle cx={[334,156,306][k]} cy={[116,85,58][k]} r={k===2?24:42} fill={cream}/>
    <path d="M0 176L68 108 90 140 151 93 198 139 254 110 348 177 412 117 473 87 520 132V221H0" fill="#365775" opacity=".47"/>
    {many(18,i=><g transform={`translate(${i*31-6} ${131+i*37%52})`}>
      <path d="M0 96V0L16 -17 32 0V96" fill={i%2?"#36596a":"#435b68"}/>
      <path d="M6 9v9m9 -9v9m9 -9v9M6 25v8m9 -8v8" stroke={i%3?brass:navy} strokeWidth="4"/>
    </g>)}
    <rect y="213" width="520" height="107" fill={`url(#${id}-river)`}/>
    <g className="wiRipples">
      {many(65,i=><rect x={i*193%515} y={218+i*31%97} width={i%5*5+5} height={1+i%2} rx="1" fill={i%4?"#88c3c0":honey} opacity={i%4?".42":".85"}/>)}
    </g>
    {many(4,i=><path d="M-9 -4Q-4 -5 0 0Q5 -7 10 -6" transform={`translate(${201+i*23} ${83-i*9%26})`} stroke={navy} strokeWidth="1.7" fill="none"/>)}
  </>;
}
function Pier({city,id}) {
  const running=city.ferry||city.ending;
  return <>
    <path d="M0 37L43 66V43L84 11 124 43V117L188 154V283H0" fill={navy}/>
    <path d="M37 48L84 8 130 47M0 156L89 96 197 155" fill={night} stroke={brass} strokeWidth="5"/>
    <path d="M84 9V-7M38 104H131M0 152H189" stroke={night} strokeWidth="9"/>
    <circle cx="84" cy="69" r="26" fill={honey} stroke={night} strokeWidth="6"/>
    <path d="M84 49V69L99 76" fill="none" stroke={navy} strokeWidth="4"/>
    {many(4,i=><g transform={`translate(${4+i*43} 169)`}><rect width="35" height="71" rx="14" fill={night}/>
      <rect x="4" y="6" width="27" height="44" rx="10" fill={i===2&&!city.mail?teal:honey}/>
      <path d="M18 5V57M0 23H32" stroke={navy} strokeWidth="4"/></g>)}
    <rect x="16" y="123" width="134" height="31" rx="4" fill={city.cinema?"#ffe09b":teal} stroke={brass} strokeWidth="2"/>
    <text x="83" y="145" fontFamily="serif" textAnchor="middle" fontSize="18" fill={city.cinema?night:cream}>{city.cinema?"K I N O":"L U M A"}</text>
    {city.mail==="window" && <path d="M98 189h26v16H98Z M98 189l13 9 13 -9" fill={cream} stroke={red} strokeWidth="2"/>}
    <path d="M0 238H233V255H0M20 249H38V320H20M167 253H180V297H167" fill={night}/>
    <path d="M0 238H234" stroke={brass} strokeWidth="5"/>
    <g transform={running?"translate(322 212)":"translate(363 194) scale(.8)"}>
      <g className={running?"wiFerry":""}>
        <rect x="-58" y="-25" width="104" height="39" rx="6" fill={navy}/>
        <rect x="-27" y="-49" width="40" height="28" fill={red}/>
        <path d="M-36 -50H20M-70 -25H55" stroke={night} strokeWidth="7"/>
        {many(5,i=><rect x={-48+i*19} y="-16" width="12" height="16" rx="2" fill={running?honey:teal}/>)}
        <path d="M-93 2Q0 21 93 -7L61 29H-74Z" fill={red} stroke={night} strokeWidth="4"/>
        <path d="M-88 5Q-4 23 85 -3" fill="none" stroke={honey} strokeWidth="3"/>
        {running && <Lamp x={-8} y={-38} id={id}/>}
      </g>
    </g>
    <path d="M475 300V66Q475 41 429 70V102M419 102H440" fill="none" stroke={night} strokeWidth="9"/>
    <rect x="414" y="105" width="29" height="33" fill={brass} stroke={night} strokeWidth="5"/>
    <Lamp x={428} y={120} r={9} id={id}/>
    <path d="M376 320L412 272 520 246V320M0 320V290L89 320" fill={night}/>
    <path d="M395 280L520 250" stroke="#96533f" strokeWidth="6"/>
    <path d="M0 0Q205 145 520 10" stroke={night} fill="none" strokeWidth="2"/>
    {many(11,i=>{const t=(i+1)/12;return <Lamp x={410*t+110*t*t} y={290*t-280*t*t+4} id={id} r={3}/>;})}
    <g transform="translate(46 251) rotate(9)">
      <rect width="97" height="60" rx="5" fill="#6c3832" stroke={brass} strokeWidth="3"/>
      <path d="M8 5V55M15 5V55" stroke={brass} strokeWidth="2"/>
      <path d="M31 19H84M31 27H65M31 35H70" stroke={honey} strokeWidth="3"/>
      <circle cx="77" cy="39" r="12" fill={red} stroke={honey}/>
      {city.ferry && <path d="M79 25L73 36 81 41 76 52" stroke={night} strokeWidth="5" fill="none"/>}
    </g>
  </>;
}
function Gardens({city,id}) {
  const well=city.water==="well",bell=city.metal==="bell";
  return <>
    <path d="M0 247L0 92 69 44 131 103V248M470 69L520 36V235H458Z" fill={navy}/>
    <path d="M-9 95L70 36 142 101" stroke={night} strokeWidth="13" fill="none"/>
    <path d="M69 38V12M13 167H127" stroke={night} strokeWidth="5"/>
    <rect x="32" y="79" width="76" height="79" rx="32" fill={night}/>
    <path d="M69 78V101q0 12 10 5" stroke={brass} strokeWidth="5" fill="none"/>
    {bell && <g className="wiBell">
      <path d="M41 137Q51 132 51 115A18 18 0 0 1 87 115Q87 132 97 137Z" fill={brass} stroke={honey} strokeWidth="3"/>
      <circle cx="69" cy="144" r="6" fill={honey}/>
    </g>}
    <path d="M0 258L252 226 520 240V320H0Z" fill="#634439"/>
    {many(8,i=><path d={`M${i*80} 320L${153+i*36} 242`} stroke={night} opacity=".4" strokeWidth="4"/>)}
    <path d="M187 241V112M383 241V112" fill="none" stroke={night} strokeWidth="14"/>
    <path d="M151 119L275 51 415 119Z" fill={well?navy:red} stroke={night} strokeWidth="6"/>
    <path d={well?"M160 112L207 88M256 62L275 51L409 114":"M157 115L275 51L409 114"} stroke={honey} fill="none" strokeWidth="5"/>
    {well && <path d="M196 93L244 68 229 108 210 103 205 113Z" fill="#ffc77f"/>}
    <path d="M284 86V208" stroke={night} strokeWidth="4"/>
    <circle cx="284" cy="103" r="9" fill={brass}/>
    <ellipse cx="282" cy="211" rx="71" ry="15" fill={night}/>
    <path d="M211 211Q280 233 353 211V259Q280 281 211 259Z" fill={teal} stroke={night} strokeWidth="4"/>
    <path d="M210 213Q280 238 354 213" fill="none" stroke={brass} strokeWidth="7"/>
    {well?<g>
      <path d="M264 167H304L299 195H269Z" fill={red} stroke={night} strokeWidth="3"/>
      <path d="M268 167Q284 142 299 167" fill="none" stroke={night} strokeWidth="3"/>
      {many(35,i=><path className="wiRain" d="M0 0l-4 15" transform={`translate(${i*77%520} ${i*43%286})`} stroke="#bce8e7" strokeWidth="2" opacity=".6"/>)}
    </g>:<g transform="translate(361 182)">
      <rect width="155" height="72" rx="32" fill="#7ea69f" stroke={navy} strokeWidth="5"/>
      <path d="M35 2V68M116 2V68M-7 69H160" stroke={navy} strokeWidth="9"/>
      {[32,118].map(x=><circle key={x} cx={x} cy="77" r="16" fill={brass} stroke={night} strokeWidth="10"/>)}
      <path d="M77 12Q46 51 77 54Q108 51 77 12" fill={teal}/>
    </g>}
    <Lamp x={188} y={150} id={id} r={7}/><Lamp x={381} y={150} id={id} r={7}/>
    <path d="M0 201H86V238H149" stroke={brass} strokeWidth="16" fill="none"/>
    <circle cx="65" cy="201" r="24" fill={navy} stroke={red} strokeWidth="7"/>
    <path d="M45 201H85M65 181V221" stroke={red} strokeWidth="5"/>
    {many(3,i=><g transform={`translate(${i*128-36} ${286-i%2*13})`}>
      {city.train!=="hills" && many(6,j=><path d="M0 0Q-25 -37 0 -49Q21 -27 0 0" transform={`translate(${20+j*13} 9) rotate(${j*37%94-45})`} fill={j%2?"#437862":"#86a765"}/>)}
      <rect width="119" height="56" fill={night}/><path d="M4 5H116M4 22H116M4 39H116" stroke="#96573b" strokeWidth="12"/>
    </g>)}
    <path d="M417 274H520M397 291H520M377 308H520" stroke={night} strokeWidth="11"/>
  </>;
}
function Tower({city,id}) {
  const human=city.ending==="B",split=city.ending==="C";
  return <>
    {many(3,i=><g transform={`translate(${[109,426,254][i]} ${[66,55,14][i]}) scale(${i===2?1.23:.86})`}>
      <path d="M-52 250V28L0 -12 52 28V250" fill={navy} stroke={night} strokeWidth="5"/>
      <path d="M-69 27L0 -16 69 27Z" fill={night} stroke={brass} strokeWidth="3"/>
      {many(3,j=><g transform={`translate(0 ${45+j*47})`}>
        {many(3,k=><rect x={-37+k*29} width="14" height="32" rx="7" fill={human||split&&i!==2?honey:(k===j?night:"#78c6cd")}/>)}
      </g>)}
    </g>)}
    <path d="M0 181Q246 258 520 171V212Q265 285 0 220Z" fill={night}/>
    <path d="M0 181Q246 258 520 171" stroke={brass} strokeWidth="4" fill="none"/>
    <g transform="translate(254 110)">
      <circle r="58" fill={night} stroke={brass} strokeWidth="5"/>
      {many(28,i=><path d="M0 -51V-45" transform={`rotate(${i*360/28})`} stroke={honey} strokeWidth="2"/>)}
      {human?<path d="M0 -39V0L22 14" stroke={honey} strokeWidth="7" fill="none"/>:<g className="wiEye">
        <path d="M-39 0Q0 -46 39 0Q0 46 -39 0" fill="#80d6d3"/>
        <circle r="19" fill={navy}/><circle r="9" fill={split?honey:"#a3ffff"}/>
      </g>}
    </g>
    <path d="M0 320V255Q120 222 253 280Q390 216 520 251V320Z" fill={night}/>
    <path d="M13 301L223 282M305 279L520 298" stroke={teal} strokeWidth="6"/>
    {many(6,i=><g transform={`translate(${i*93+20} ${(i===2||i===3)?269:246})`}>
      <rect x="-2" y="-27" width="4" height="84" fill={navy}/><Lamp x={0} y={-32} r={6} id={id}/>
    </g>)}
    {city.train && <g transform={city.train==="delta"?"translate(139 183)":"translate(392 175)"}>
      <path d="M-45 0V-29H-11V-19H25V-42H36V-18H45V0Z" fill={night}/>
      <rect x="-40" y="-23" width="20" height="13" fill={honey}/>
      {many(4,i=><circle cx={i*21-32} cy="3" r="7" fill={brass}/>)}
    </g>}
  </>;
}
export const District = memo(function District({k,city,id}) {
  const Scene=[Pier,Gardens,Tower][k];
  return <g><Town k={k} id={id}/><Scene city={city} id={id}/></g>;
});

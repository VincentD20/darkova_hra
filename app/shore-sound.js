// Scene changes are public. Never derive a cue from a ballot, a private clue
// or a single player's readiness. Repeated snapshots must be silent.
const entrances = {
  boat:"wake", keys:"chain", seal:"stamp", mail:"paper", scraps:"paper",
  paths:"paper", minutes:"paper", ruling:"stamp", trainResult:"train",
  studio:"paper", portrait:"shutter", mailReturn:"paper", table:"china", awards:"bell",
};
const resolved = {
  lights:"wake", bell:"bell", forms:"stamp", lock:"chain", valves:"water", restore:"water",
  ledger:"paper", rings:"chain", objection:"stamp", wiring:"switch",
  cord:"switch", photo:"paper", reflection:"glass",
};
export function shoreCue(before,now) {
  if (!before || !now || before.paused || now.paused || before.code!==now.code ||
      before.me!==now.me || !before.shore || !now.shore) return;
  const a=before.shore,b=now.shore;
  if (a.step!==b.step) return entrances[b.step];
  if (!a.cinema && b.cinema) return "shutter";
  if (!a.solved && b.solved) return resolved[b.step];
}
export function locationSound(q) {
  if (["credits","exam","tiebreak","awards"].includes(q.step)) return "quiet";
  if (["wiring","chair","cord","mine","rings","imprint","metalResult"].includes(q.step) || q.topic==="metal") return "works";
  if (q.council && !["homecoming","mailReturn","trainResult","lights"].includes(q.step)) return "inside";
  if (["garden","valves","divert","restore","ledger","waterResult"].includes(q.step)) return "stream";
  return "river";
}

// A single, looping noise buffer. Filtering and slow swells make the sound
// specific to the location. Short impacts share the same source material.
export function makeSound(ctx) {
  const output=ctx.createGain();
  output.connect(ctx.destination);
  output.gain.value=0;
  const noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate);
  const channel=noise.getChannelData(0);
  for(let i=0;i<channel.length;i++) channel[i]=Math.random()*2-1;
  let zone, bed=[], impacts=[];
  function stop(nodes) {
    for(const node of nodes) { node.stop(); node.disconnect(); }
    nodes.length=0;
  }
  function hiss(hz,type="lowpass") {
    const source=ctx.createBufferSource(), tone=ctx.createBiquadFilter(), level=ctx.createGain();
    source.buffer=noise;
    tone.type=type;
    tone.frequency.value=hz;
    source.connect(tone).connect(level).connect(output);
    return {source,level};
  }
  function ambient(next) {
    if (next===zone) return;
    stop(bed);
    zone=next;
    const profile={river:[560,.19,1730,.023],stream:[970,.15,2900,.032],works:[260,.22,720,.055],inside:[310,.092,1680,.009]}[next];
    if (!profile) return;
    for(let i=0;i<2;i++) {
      const {source,level}=hiss(profile[i*2],i?"bandpass":"lowpass");
      source.loop=true;
      const swell=ctx.createOscillator(), depth=ctx.createGain();
      level.gain.value=profile[i*2+1];
      depth.gain.value=level.gain.value*.42;
      swell.frequency.value=next==="works" ? 1.24+i*.22 : .103+i*.135;
      swell.connect(depth).connect(level.gain);
      source.start(0,.33*i); swell.start();
      bed.push(source,swell);
    }
  }
  function pulse(hz,vol,duration,delay=0,rough=false) {
    let source,level;
    if (rough) ({source,level}=hiss(hz,"bandpass"));
    else {
      source=ctx.createOscillator(); source.frequency.value=hz;
      level=ctx.createGain(); source.connect(level).connect(output);
    }
    const start=ctx.currentTime+delay;
    level.gain.setValueAtTime(0,start);
    level.gain.linearRampToValueAtTime(vol,start+Math.min(.015,duration/6));
    level.gain.exponentialRampToValueAtTime(.0001,start+duration);
    source.onended=()=>{source.disconnect();impacts=impacts.filter(n=>n!==source);};
    source.start(start); source.stop(start+duration+.01);
    impacts.push(source);
  }
  function cue(key) {
    if(!key) return;
    const hit=(hz,delay=0)=>{pulse(hz,.14,.12,delay);pulse(1620,.22,.07,delay,true);};
    switch(key) {
      case "bell":
        for(const t of [0,.54]) {
          hit(355,t);
          [447,891,1210,2134].forEach((hz,i)=>pulse(hz,.105/(i+1),2.1-.27*i,t));
        }
        break;
      case "switch": hit(186); hit(123,.08); break;
      case "chain": [0,.09,.16,.28].forEach((t,i)=>{hit(1320+303*i,t);pulse(2600,.17,.22,t,true);}); break;
      case "paper": pulse(1650,.23,.37,0,true);pulse(2900,.11,.24,.14,true);break;
      case "stamp": hit(107); pulse(76,.12,.27); hit(180,.13); break;
      case "shutter": hit(430);pulse(890,.26,.125,.02,true);hit(234,.15); break;
      case "glass": case "china": pulse(1203,.074,.75);pulse(2607,.027,.29);hit(313,.04);break;
      case "water": case "wake": pulse(757,.28,1.58,0,true);pulse(1240,.133,.86,.27,true);break;
      case "train":
        pulse(221,.076,1.85);pulse(329,.041,1.6);
        for(let i=0;i<4;i++){hit(99,i*.42);hit(121,i*.42+.13);}
        break;
    }
  }
  return {
    ambient,cue,
    volume(level){output.gain.setTargetAtTime(Math.max(0,Math.min(1,level/100)),ctx.currentTime,.032);},
    silence(){stop(bed);stop(impacts);zone=null;output.gain.value=0;},
  };
}

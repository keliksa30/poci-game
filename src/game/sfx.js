let actx = null
function ctx(){
  try{
    actx ||= new (window.AudioContext || window.webkitAudioContext)()
    if(actx.state==='suspended') actx.resume()
    return actx
  }catch{ return null }
}
function tone(freq, dur, type='sine', vol=0.07){
  const a = ctx()
  if(!a) return
  const o = a.createOscillator()
  const g = a.createGain()
  o.type = type
  o.frequency.value = freq
  g.gain.setValueAtTime(vol, a.currentTime)
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur)
  o.connect(g).connect(a.destination)
  o.start()
  o.stop(a.currentTime + dur)
}

const SCALE = [440, 493.88, 554.37, 659.25, 739.99, 880, 987.77, 1108.73]

export const sfx = {
  pop(){ tone(520,.08); setTimeout(()=>tone(780,.12),60) },
  tick(){ tone(340,.05,'triangle',.05) },
  coin(){ tone(880,.06); setTimeout(()=>tone(1245,.1),50) },
  fail(){ tone(200,.25,'sawtooth',.06); setTimeout(()=>tone(160,.35,'sawtooth',.06),150) },
  win(){ [523.25, 659.25, 783.99, 1046.5].forEach((f,i)=> setTimeout(()=>tone(f,.18,'sine',.09), i*80)) },
  cardScore(index=0){
    const baseFreq = SCALE[index % SCALE.length]
    tone(baseFreq, .12, 'sine', .08)
    setTimeout(()=> tone(baseFreq * 1.5, .08, 'triangle', .04), 30)
  },
  stickerTrigger(isXMult=false){
    if(isXMult){
      [587.33, 739.99, 880, 1174.66].forEach((f,i)=> setTimeout(()=> tone(f, .16, 'sine', .09), i*40))
    } else {
      tone(659.25, .1, 'triangle', .08)
      setTimeout(()=> tone(987.77, .14, 'sine', .09), 50)
    }
  },
  multSlam(){
    tone(110, .28, 'triangle', .16)
    tone(220, .2, 'sine', .1)
    setTimeout(()=> tone(880, .15, 'sine', .08), 40)
  },
  scoreRoll(){
    tone(580, .04, 'triangle', .04)
  },
  cardDraw(){
    tone(440, .06, 'sine', .06)
    setTimeout(() => tone(660, .09, 'triangle', .08), 50)
  },
  pawSquish(){
    // Tactile squishy thud
    tone(95, .22, 'triangle', .22)
    tone(180, .15, 'sine', .14)
    setTimeout(() => tone(520, .08, 'sine', .09), 60)
  },
  shockwaveTwinkle(){
    [659.25, 783.99, 987.77, 1318.51].forEach((f, i) => {
      setTimeout(() => tone(f, .12, 'sine', .07), i * 45)
    })
  },
  tallyTick(){
    tone(620, .04, 'triangle', .05)
  },
  slamExplosion(){
    tone(130, .3, 'triangle', .25)
    tone(260, .22, 'sine', .18)
    const chords = [523.25, 659.25, 783.99, 1046.5, 1318.51]
    chords.forEach((f, i) => {
      setTimeout(() => tone(f, .22, 'sine', .1), i * 35)
    })
  },
  brokenSticker(){
    tone(280, .18, 'sawtooth', .15)
    setTimeout(() => tone(210, .22, 'sawtooth', .18), 80)
    setTimeout(() => tone(140, .35, 'sawtooth', .2), 160)
  },
  arcadeTargetMet(){
    [440, 554.37, 659.25, 880, 1108.73, 1318.51].forEach((f, i) => {
      setTimeout(() => tone(f, .15, 'sine', .1), i * 50)
    })
  }
}



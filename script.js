const $time = document.getElementById('time');
const $phase = document.getElementById('phase');
const $start = document.getElementById('start');
const $reset = document.getElementById('reset');
const $n = document.getElementById('n');

let focus = 25*60, brk = 5*60;
let remaining = focus;
let running = false;
let onBreak = false;
let sessions = +(localStorage.getItem('pace.sessions')||0);
let tickId = null;

$n.textContent = sessions;

function fmt(s){
  const m = Math.floor(s/60), sec = s%60;
  return String(m).padStart(2,'0')+':'+String(sec).padStart(2,'0');
}
function draw(){
  $time.textContent = fmt(remaining);
  $phase.textContent = onBreak ? 'break' : 'focus';
  $phase.classList.toggle('break', onBreak);
  document.title = fmt(remaining) + ' — pace';
}
function tick(){
  if(remaining<=0){
    if(onBreak){ /* break ended, back to focus */ }
    else { sessions++; localStorage.setItem('pace.sessions', sessions); $n.textContent = sessions; }
    onBreak = !onBreak;
    remaining = onBreak ? brk : focus;
    beep();
  }
  remaining--;
  draw();
}
function beep(){
  try{
    const ctx = new (window.AudioContext||window.webkitAudioContext)();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.connect(g); g.connect(ctx.destination);
    o.frequency.value = 880; g.gain.value = .1;
    o.start(); o.stop(ctx.currentTime + .25);
  }catch{}
}
$start.onclick = () => {
  running = !running;
  $start.textContent = running ? 'pause' : 'resume';
  if(running){ tickId = setInterval(tick, 1000); }
  else { clearInterval(tickId); }
};
$reset.onclick = () => {
  clearInterval(tickId); running = false; onBreak = false;
  remaining = focus; $start.textContent = 'start'; draw();
};
document.querySelectorAll('#presets button').forEach(b => {
  b.onclick = () => {
    document.querySelectorAll('#presets button').forEach(x=>x.classList.remove('active'));
    b.classList.add('active');
    focus = +b.dataset.f*60; brk = +b.dataset.b*60;
    clearInterval(tickId); running = false; onBreak = false;
    remaining = focus; $start.textContent = 'start'; draw();
  };
});
document.querySelector('#presets button').classList.add('active');
draw();
// Final corrected script.js — paste as-is

// ---------- QUESTIONS (30 sample, extendable) ----------
const MASTER_QUESTIONS = [
  { q: 'What does HTML stand for?', type:'single', opts: ['Hyper Text Markup Language','Home Tool Markup Language','Hyperlinks Text Language','HighText Markup Language'], answer:0, hint:'Starts with Hyper Text' },
  { q: 'Which language is used to style web pages?', type:'single', opts:['HTML','JQuery','CSS','XML'], answer:2 },
  { q: 'Inside which HTML element do we put the JavaScript?', type:'single', opts:['<script>','<js>','<javascript>','<code>'], answer:0 },
  { q: 'Which company developed the React library?', type:'single', opts:['Google','Facebook','Microsoft','Twitter'], answer:1 },
  { q: 'Which HTML attribute is used for inline styles?', type:'single', opts:['class','style','font','id'], answer:1 },
  { q: 'Which symbol is used for comments in JavaScript?', type:'single', opts:['//','<!-- -->','/* */','#'], answer:0 },
  { q: 'What does CSS stand for?', type:'single', opts:['Creative Style Sheets','Colorful Style System','Cascading Style Sheets','Computer Style Sheets'], answer:2 },
  { q: 'Which keyword declares a variable in JavaScript?', type:'single', opts:['var','let','const','All of the above'], answer:3 },
  { q: 'What is the correct HTML element for the largest heading?', type:'single', opts:['<heading>','<h6>','<h1>','<top>'], answer:2 },
  { q: 'Which built-in method returns the length of the string?', type:'single', opts:['length()','size()','index()','None'], answer:0 },
  { q: 'Which operator is used to assign a value to a variable?', type:'single', opts:['-','=','==','==='], answer:1 },
  { q: 'Which HTML tag is used to create a link?', type:'single', opts:['<a>','<link>','<href>','<url>'], answer:0 },
  { q: 'Which method adds an element to the end of an array in JavaScript?', type:'single', opts:['push()','pop()','shift()','unshift()'], answer:0 },
  { q: 'Which CSS property controls the text size?', type:'single', opts:['font-style','text-size','font-size','text-style'], answer:2 },
  { q: 'Which tag is used for an unordered list?', type:'single', opts:['<ul>','<ol>','<li>','<list>'], answer:0 },
  { q: 'Select prime numbers', type:'multi', opts:['2','4','9','7'], answer:[0,3] },
  { q: 'Which HTML tag is used for table row?', type:'single', opts:['<tr>','<td>','<th>','<table>'], answer:0 },
  { q: 'Select HTTP methods that are idempotent', type:'multi', opts:['GET','POST','PUT','DELETE'], answer:[0,2] },
  { q: 'Which is used for version control?', type:'single', opts:['Git','Node','React','Docker'], answer:0 },
  { q: 'Which built-in array method removes the last element?', type:'single', opts:['push()','pop()','shift()','unshift()'], answer:1 },
  { q: 'Fill the blank: JSON stands for ________.', type:'fill', opts:[], answer:['JavaScript Object Notation','javascript object notation'] },
  { q: 'Which tag breaks a line?', type:'single', opts:['<br>','<hr>','<p>','<div>'], answer:0 },
  { q: 'Which CSS framework is utility-first?', type:'single', opts:['Bootstrap','Tailwind','Bulma','Foundation'], answer:1 },
  { q: 'Which is NOT a SQL database?', type:'single', opts:['MySQL','PostgreSQL','MongoDB','MariaDB'], answer:2 },
  { q: 'Which HTML element defines the body of a document?', type:'single', opts:['<body>','<head>','<meta>','<link>'], answer:0 },
  { q: 'Which loop is guaranteed to run at least once?', type:'single', opts:['for','while','do...while','foreach'], answer:2 },
  { q: 'Which is the CSS shorthand for font-size, font-weight, font-family?', type:'single', opts:['font','font-style','font-family','font-variant'], answer:0 },
  { q: 'Select frontend frameworks', type:'multi', opts:['React','Django','Angular','Laravel'], answer:[0,2] },
  { q: 'Fill: The DOM stands for ________.', type:'fill', opts:[], answer:['Document Object Model','document object model'] },
  { q: 'Which symbol starts a single-line comment in JS?', type:'single', opts:['//','/*','<!--','#'], answer:0 }
];

// ---------- state ----------
let playerName = '';
let questions = [];       // current quiz questions
let answers = [];         // user answers per index
let index = 0;
let timer = null;
let timeLeft = 30;
const PER_Q_SECONDS = 30;
let qCount = 8;
let shuffleEnabled = true;

// lifelines state
let lifelines = { fifty:false, skip:false, extraTime:false };

// DOM refs
const startPanel = document.getElementById('startPanel');
const quizPanel = document.getElementById('quizPanel');
const questionCard = document.getElementById('questionCard');
const progressText = document.getElementById('progressText');
const progressFill = document.getElementById('progressFill');
const timerLabel = document.getElementById('timer');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const submitBtn = document.getElementById('submitBtn');
const startBtn = document.getElementById('startBtn');
const playerNameInput = document.getElementById('playerName');
const qCountSelect = document.getElementById('qCount');
const shuffleQ = document.getElementById('shuffleQ');
const btn5050 = document.getElementById('btn5050');
const btnSkip = document.getElementById('btnSkip');
const btnTime = document.getElementById('btnTime');
const hintBox = document.getElementById('hintBox');
const resultPanel = document.getElementById('resultPanel');
const resultSummary = document.getElementById('resultSummary');
const restartBtn = document.getElementById('restartBtn');
const backHomeBtn = document.getElementById('backHomeBtn');
const saveScoreBtn = document.getElementById('saveScoreBtn');
const leaderboardPanel = document.getElementById('leaderboardPanel');
const leaderList = document.getElementById('leaderList');
const leaderOpen = document.getElementById('leaderOpen');
const closeLeaderBtn = document.getElementById('closeLeaderBtn');
const clearAllLeaderBtn = document.getElementById('clearAllLeaderBtn');
const themeSelect = document.getElementById('themeSelect');

// helper
const randShuffle = arr => {
  const a = arr.slice();
  for (let i = a.length-1; i>0; i--){
    const j = Math.floor(Math.random()*(i+1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// leaderboard key
const LEADER_KEY = 'quiz_leaderboard_v1';

// i18n simple
function t(s){ return s; }

// ---------- build questions ----------
function buildQuestions(n, shuffle){
  let pool = MASTER_QUESTIONS.slice();
  if (shuffle) pool = randShuffle(pool);
  pool = pool.slice(0, n);
  // when shuffling options we must remap answers
  const built = pool.map(q=>{
    if (q.type === 'fill') return JSON.parse(JSON.stringify(q));
    const copy = JSON.parse(JSON.stringify(q));
    if (shuffle && Array.isArray(copy.opts) && copy.opts.length){
      const pair = copy.opts.map((o,i)=>({o,i}));
      const shuffled = randShuffle(pair);
      copy.opts = shuffled.map(p=>p.o);
      if (copy.type === 'single'){
        copy.answer = shuffled.findIndex(p=>p.i === q.answer);
      } else if (copy.type === 'multi'){
        const orig = q.answer.slice();
        const newAns = [];
        shuffled.forEach((p, idx) => { if (orig.includes(p.i)) newAns.push(idx); });
        copy.answer = newAns.sort((a,b)=>a-b);
      }
    } else {
      // keep original answer index(s)
      copy.answer = q.answer;
    }
    return copy;
  });
  return built;
}

// ---------- render ----------
function renderQuestion(){
  const item = questions[index];
  questionCard.innerHTML = '';
  progressText.textContent = `Q ${index+1} / ${questions.length}`;
  const pct = Math.round(((index) / questions.length) * 100);
  progressFill.style.width = `${pct}%`;

  const title = document.createElement('div'); title.className='questionTitle'; title.textContent = item.q;
  questionCard.appendChild(title);

  const optWrap = document.createElement('div'); optWrap.className='options';

  if (item.type === 'single'){
    item.opts.forEach((opt,i)=>{
      const label = document.createElement('label'); label.className='option';
      const input = document.createElement('input'); input.type='radio'; input.name='answer'; input.value = i;
      if (answers[index] === i) input.checked = true;
      input.addEventListener('change', ()=>{ answers[index] = i; });
      label.appendChild(input);
      const span = document.createElement('span'); span.textContent = opt;
      label.appendChild(span);
      optWrap.appendChild(label);
    });
  } else if (item.type === 'multi'){
    item.opts.forEach((opt,i)=>{
      const label = document.createElement('label'); label.className='option';
      const input = document.createElement('input'); input.type='checkbox'; input.name='answerMulti'; input.value = i;
      if (Array.isArray(answers[index]) && answers[index].includes(i)) input.checked = true;
      input.addEventListener('change', ()=>{
        const checks = Array.from(document.querySelectorAll('input[name="answerMulti"]:checked')).map(n=>parseInt(n.value,10));
        answers[index] = checks;
      });
      label.appendChild(input);
      const span = document.createElement('span'); span.textContent = opt;
      label.appendChild(span);
      optWrap.appendChild(label);
    });
  } else if (item.type === 'fill'){
    const input = document.createElement('input'); input.className='fill-input'; input.type='text';
    input.placeholder = 'Type your answer';
    input.value = answers[index] || '';
    input.addEventListener('input', ()=> { answers[index] = input.value; });
    optWrap.appendChild(input);
  }

  questionCard.appendChild(optWrap);

  // lifeline effects reset visual
  resetRemovedOptions();

  prevBtn.disabled = index === 0;
  nextBtn.disabled = index === questions.length - 1;
}

// ---------- timer ----------
function resetTimer(seconds){
  clearInterval(timer);
  timeLeft = seconds;
  updateTimerLabel();
  timer = setInterval(()=>{
    timeLeft--;
    updateTimerLabel();
    if (timeLeft <= 0){
      clearInterval(timer);
      // auto-save current (if none, remains null) then next or submit
      saveCurrentAnswer();
      if (index >= questions.length - 1) {
        submitQuiz();
      } else {
        index++;
        renderQuestion();
      }
    }
  }, 1000);
}
function updateTimerLabel(){
  const mm = String(Math.floor(timeLeft / 60)).padStart(2,'0');
  const ss = String(timeLeft % 60).padStart(2,'0');
  timerLabel.textContent = `${mm}:${ss}`;
  timerLabel.style.color = timeLeft <= 5 ? '#ff1744' : '';
}

// ---------- save current answer ----------
function saveCurrentAnswer(){
  const active = questions[index];
  if (!active) return;
  if (active.type === 'single'){
    const sel = document.querySelector('input[name="answer"]:checked');
    answers[index] = sel ? parseInt(sel.value,10) : null;
  } else if (active.type === 'multi'){
    const checks = Array.from(document.querySelectorAll('input[name="answerMulti"]:checked')).map(n=>parseInt(n.value,10));
    answers[index] = checks;
  } else if (active.type === 'fill'){
    const inp = questionCard.querySelector('.fill-input');
    answers[index] = inp ? inp.value.trim() : '';
  }
}

// ---------- submit ----------
function submitQuiz(){
  clearInterval(timer);
  saveCurrentAnswer();

  // scoring
  let score = 0;
  const details = [];
  questions.forEach((q,i)=>{
    const user = answers[i];
    let ok = false;
    if (q.type === 'single'){
      ok = (user === q.answer);
    } else if (q.type === 'multi'){
      const corr = Array.isArray(q.answer) ? q.answer.slice().sort() : [];
      const usr = Array.isArray(user) ? user.slice().sort() : [];
      ok = JSON.stringify(corr) === JSON.stringify(usr);
    } else if (q.type === 'fill'){
      if (typeof q.answer === 'string') ok = (String(user||'').trim().toLowerCase() === q.answer.trim().toLowerCase());
      else if (Array.isArray(q.answer)) ok = q.answer.some(a => String(user||'').trim().toLowerCase() === a.trim().toLowerCase());
    }
    if (ok) score++;
    details.push({ q:q.q, user, correct:q.answer, ok });
  });

  // render result
  resultSummary.innerHTML = `<p style="font-weight:700;">${playerName || 'Anonymous'} — Score: ${score} / ${questions.length}</p>`;
  details.forEach((d, idx)=>{
    const div = document.createElement('div');
    div.className = d.ok ? 'correct' : 'wrong';
    const userTxt = d.user !== null && d.user !== undefined && d.user !== '' ? (Array.isArray(d.user) ? d.user.join(', ') : d.user) : 'No answer';
    let correctTxt = Array.isArray(d.correct) ? d.correct.join(', ') : d.correct;
    if (d.correct && questions[idx].type !== 'fill') {
      // render option text for correct answers
      const q = questions[idx];
      if (questions[idx].type === 'single') correctTxt = q.opts[d.correct];
      else if (questions[idx].type === 'multi') correctTxt = (d.correct.map(i => q.opts[i])).join(', ');
    }
    div.innerHTML = `<strong>Q${idx+1}:</strong> ${d.q}<br><strong>Your:</strong> ${userTxt} &nbsp;&nbsp; <strong>Correct:</strong> ${correctTxt}`;
    resultSummary.appendChild(div);
  });

  // save to leaderboard array
  addToLeaderboard({ name: playerName || 'Anonymous', score, total: questions.length, date: new Date().toISOString() });

  // show
  startPanel.classList.add('hidden');
  quizPanel.classList.add('hidden');
  leaderboardPanel.classList.add('hidden');
  resultPanel.classList.remove('hidden');

  // confetti threshold
  const percent = Math.round((score/questions.length)*100);
  if (percent >= 70) launchConfetti();
}

// ---------- leaderboard ----------
function loadLeaderboard(){
  const raw = localStorage.getItem(LEADER_KEY);
  return raw ? JSON.parse(raw) : [];
}
function saveLeaderboard(board){ localStorage.setItem(LEADER_KEY, JSON.stringify(board.slice(0,50))); }
function addToLeaderboard(rec){
  const board = loadLeaderboard();
  board.push(rec);
  board.sort((a,b)=> (b.score/b.total) - (a.score/a.total) || (new Date(b.date) - new Date(a.date)));
  saveLeaderboard(board);
}
function renderLeaderboard(){
  const board = loadLeaderboard().slice(0,20);
  leaderList.innerHTML = '';
  if (board.length === 0) { leaderList.innerHTML = '<li>(no entries)</li>'; return; }
  board.forEach(r=> {
    const li = document.createElement('li');
    li.textContent = `${r.name} — ${r.score}/${r.total} — ${new Date(r.date).toLocaleString()}`;
    leaderList.appendChild(li);
  });
}

// ---------- lifelines ----------
btn5050.addEventListener('click', ()=>{
  if (lifelines.fifty) return;
  const q = questions[index];
  if (!q || q.type !== 'single') { alert('50/50 works only on single-choice questions'); return; }
  const opts = questionCard.querySelectorAll('.option');
  const wrongIdx = [];
  opts.forEach((el, i) => { if (i !== q.answer) wrongIdx.push(i); });
  const hide = randShuffle(wrongIdx).slice(0, Math.min(2, wrongIdx.length));
  hide.forEach(i => {
    const el = opts[i];
    if (el) el.style.opacity = '0.35';
  });
  lifelines.fifty = true;
  btn5050.classList.add('used');
});

btnSkip.addEventListener('click', ()=>{
  if (lifelines.skip) return;
  lifelines.skip = true;
  btnSkip.classList.add('used');
  saveCurrentAnswer();
  if (index < questions.length - 1) { index++; renderQuestion(); resetTimer(PER_Q_SECONDS); } else { submitQuiz(); }
});

btnTime.addEventListener('click', ()=>{
  if (lifelines.extraTime) return;
  lifelines.extraTime = true;
  btnTime.classList.add('used');
  timeLeft += 15;
  updateTimerLabel();
});

// ---------- reset removed options ----------
function resetRemovedOptions(){
  const opts = questionCard.querySelectorAll('.option');
  opts.forEach(o=> o.style.opacity = '');
}

// ---------- navigation ----------
prevBtn.addEventListener('click', ()=>{
  saveCurrentAnswer();
  if (index > 0) { index--; renderQuestion(); resetTimer(PER_Q_SECONDS); }
});
nextBtn.addEventListener('click', ()=>{
  saveCurrentAnswer();
  if (index < questions.length - 1) { index++; renderQuestion(); resetTimer(PER_Q_SECONDS); }
});

// ---------- start session ----------
startBtn.addEventListener('click', ()=>{
  playerName = playerNameInput.value.trim() || 'Anonymous';
  qCount = Math.min(parseInt(qCountSelect.value,10) || 8, MASTER_QUESTIONS.length);
  shuffleEnabled = shuffleQ.checked;
  questions = buildQuestions(qCount, shuffleEnabled);
  answers = new Array(questions.length).fill(null);
  index = 0;
  lifelines = { fifty:false, skip:false, extraTime:false };
  // UI
  resultPanel.classList.add('hidden');
  leaderboardPanel.classList.add('hidden');
  startPanel.classList.add('hidden');
  quizPanel.classList.remove('hidden');
  renderQuestion();
  resetTimer(PER_Q_SECONDS);
});

// resume buttons
leaderOpen.addEventListener('click', ()=>{
  renderLeaderboard();
  leaderboardPanel.classList.remove('hidden');
  startPanel.classList.add('hidden');
  quizPanel.classList.add('hidden');
  resultPanel.classList.add('hidden');
});

// close leaderboard
closeLeaderBtn.addEventListener('click', ()=>{
  leaderboardPanel.classList.add('hidden');
  startPanel.classList.remove('hidden');
});

// clear all leaderboard
clearAllLeaderBtn.addEventListener('click', ()=>{
  if (!confirm('Clear leaderboard?')) return;
  localStorage.removeItem(LEADER_KEY);
  renderLeaderboard();
});

// restart and back home
restartBtn.addEventListener('click', ()=>{
  // restart same quiz
  answers = new Array(questions.length).fill(null);
  index = 0;
  lifelines = { fifty:false, skip:false, extraTime:false };
  btn5050.classList.remove('used'); btnSkip.classList.remove('used'); btnTime.classList.remove('used');
  resultPanel.classList.add('hidden');
  quizPanel.classList.remove('hidden');
  renderQuestion();
  resetTimer(PER_Q_SECONDS);
});

backHomeBtn.addEventListener('click', ()=>{
  clearInterval(timer);
  // show start
  startPanel.classList.remove('hidden');
  quizPanel.classList.add('hidden');
  resultPanel.classList.add('hidden');
  leaderboardPanel.classList.add('hidden');
});

// submit button
submitBtn.addEventListener('click', ()=> {
  if (!confirm('Submit quiz now?')) return;
  submitQuiz();
});

// save score to leaderboard from results
saveScoreBtn.addEventListener('click', ()=> {
  // already saved at submit; just show leaderboard
  renderLeaderboard();
  leaderboardPanel.classList.remove('hidden');
  resultPanel.classList.add('hidden');
});

// theme switch
themeSelect.addEventListener('change', (e)=> {
  document.body.classList.remove('theme-light','theme-dark','theme-neon');
  const v = e.target.value;
  if (v === 'light') document.body.classList.add('theme-light');
  if (v === 'dark') document.body.classList.add('theme-dark');
  if (v === 'neon') document.body.classList.add('theme-neon');
});

// confetti
function launchConfetti(){
  for (let i=0;i<40;i++){
    const div = document.createElement('div');
    div.className = 'confetti';
    div.style.left = Math.random()*100 + '%';
    div.style.background = ['#ff5f6d','#ffc371','#7bd389','#7dd3fc','#c084fc'][Math.floor(Math.random()*5)];
    document.body.appendChild(div);
    setTimeout(()=> div.remove(), 1800);
  }
}

/* ---------- Init: show start ---------- */
startPanel.classList.remove('hidden');
quizPanel.classList.add('hidden');
resultPanel.classList.add('hidden');
leaderboardPanel.classList.add('hidden');

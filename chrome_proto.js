const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const dot = document.getElementById('engine-dot');
const engineTxt = document.getElementById('engine-txt');
const talk = document.getElementById('talk');
const heard = document.getElementById('heard');
const textIn = document.getElementById('textIn'); // Added missing reference
const plan = document.getElementById('plan');
const gate = document.getElementById('gate');

let rec = null;
let listening = false;

// Functional placeholders for pipeline
function listen() {
  if (rec && !listening) {
    try {
      rec.start();
      listening = true;
      talk.textContent = 'Listening...';
    } catch (err) {
      console.warn('Recognition start error:', err);
    }
  }
}

function stopTalk() {
  if (rec && listening) {
    rec.stop();
    listening = false;
    talk.textContent = 'Hold to talk';
  }
}

function parse(text) {
  // Simple command parser logic
  const cleaned = text.toLowerCase().trim();
  return {
    raw: text,
    intent: cleaned.includes('open') ? 'NAVIGATION' : 'UNKNOWN',
    action: cleaned
  };
}

function render(planObj) {
  plan.innerHTML = `<p><strong>Plan Intent:</strong> ${planObj.intent}</p>`;
}

function run(planObj) {
  gate.innerHTML = `<p><strong>Executing:</strong> "${planObj.action}"</p>`;
}

// Check SpeechRecognition Support
if (SR) {
  rec = new SR();
  rec.continuous = true;
  rec.interimResults = true;
  rec.lang = 'en-US';

  dot.classList.add('live');
  engineTxt.textContent = 'webspeech ready';

  rec.onresult = (e) => {
    let txt = '';
    for (let i = 0; i < e.results.length; i++) {
      txt += e.results[i][0].transcript;
    }
    
    // Update transcript elements
    if (textIn) textIn.value = txt;
    heard.textContent = txt;

    // Process pipeline
    const parsedData = parse(txt);
    render(parsedData);
    run(parsedData);
  };

  rec.onerror = (ev) => {
    engineTxt.textContent = 'mic: ' + ev.error;
    stopTalk();
  };

  rec.onend = () => {
    listening = false;
    talk.textContent = 'Hold to talk';
  };

  // Push-to-Talk Event Listeners (Mouse & Touch)
  talk.addEventListener('mousedown', listen);
  talk.addEventListener('mouseup', stopTalk);
  talk.addEventListener('mouseleave', stopTalk);

  talk.addEventListener('touchstart', (e) => { e.preventDefault(); listen(); });
  talk.addEventListener('touchend', stopTalk);

} else {
  engineTxt.textContent = 'no mic — type instead';
  talk.disabled = true;
}
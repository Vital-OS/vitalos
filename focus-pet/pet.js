const statusLine = document.querySelector('#status');
const speech = document.querySelector('#speech');
const openButton = document.querySelector('#open');
const workoutButton = document.querySelector('#workout');
const gate = document.querySelector('#gate');
const gateWorkoutButton = document.querySelector('#gate-workout');
const skipButton = document.querySelector('#skip');
const resetButton = document.querySelector('#reset');
const canvas = document.querySelector('#pet');
const ctx = canvas.getContext('2d');

const sprite = [
  '......11........',
  '.....1221..11...',
  '.....122111221..',
  '....1222222221..',
  '...12222222221..',
  '..1222222222221.',
  '..1221222212221.',
  '..1222222222221.',
  '.12223222223221.',
  '.12222233222221.',
  '.12222222222221.',
  '..122222222221..',
  '...1111111111...',
  '....11....11....',
];

const palette = { 1: '#273d2d', 2: '#89ae62', 3: '#f4f4c4' };
let workout = 'pending';
let interrupted = false;

function drawPet() {
  const celebrating = workout === 'complete';
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#adc780';
  ctx.fillRect(10, 25, 28, 1);
  ctx.fillRect(14, 26, 20, 1);
  sprite.forEach((row, y) => {
    Array.from(row).forEach((pixel, x) => {
      if (pixel === '.') return;
      ctx.fillStyle = palette[pixel];
      ctx.fillRect(16 + x, (celebrating ? 8 : 11) + y, 1, 1);
    });
  });
  if (celebrating) {
    ctx.fillStyle = '#456c42';
    ctx.fillRect(34, 8, 5, 1);
    ctx.fillRect(36, 6, 1, 5);
    ctx.fillRect(11, 12, 3, 1);
    ctx.fillRect(12, 11, 1, 3);
  }
}

function render() {
  const available = workout === 'complete' || workout === 'skipped';
  statusLine.textContent = available ? 'Instagram available' : 'Instagram paused until workout';
  workoutButton.hidden = available;
  workoutButton.textContent = workout === 'started' ? 'Finish demo workout' : 'Start demo workout';

  if (workout === 'complete') {
    speech.textContent = interrupted ? 'Instagram would open now.' : 'Workout done. Pip learned a victory hop!';
  } else if (workout === 'skipped') {
    speech.textContent = interrupted ? 'Instagram would open now.' : 'Taking a day off. See you tomorrow.';
  } else {
    speech.textContent = workout === 'started' ? 'Pip is counting on its tiny fingers.' : 'Pip is warming up for your workout.';
  }
  drawPet();
}

openButton.addEventListener('click', () => {
  if (workout === 'pending' || workout === 'started') {
    gateWorkoutButton.textContent = workout === 'pending' ? 'Start demo workout' : 'Return to demo workout';
    gate.showModal();
    return;
  }
  interrupted = true;
  render();
});

workoutButton.addEventListener('click', () => {
  workout = workout === 'pending' ? 'started' : 'complete';
  interrupted = false;
  render();
  if (workout === 'complete') openButton.focus();
});

gateWorkoutButton.addEventListener('click', () => {
  workout = 'started';
  gate.close();
  render();
  workoutButton.focus();
});

skipButton.addEventListener('click', () => {
  workout = 'skipped';
  gate.close();
  interrupted = false;
  render();
  openButton.focus();
});

resetButton.addEventListener('click', () => {
  workout = 'pending';
  interrupted = false;
  render();
});

render();

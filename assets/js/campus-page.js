/* EVO · /campus — explore the 3D building room by room. */
import { createCampus, STOPS } from '/assets/js/campus3d.js';
const $ = s => document.querySelector(s);
const INFO = {
  gate: ['Outside', 'The <span class="it">entrance</span>', 'EVO | NexGen-Ed in backlit letters. The sign band reads O Levels, A Levels and Junior (Grade 1–9).', '/assets/img/photos/signage-night.webp', '/assets/video/building-night.mp4'],
  lobby: ['Ground floor', 'Front <span class="it">desk</span>', 'Admissions, timetables and fee slips start here, with the admin office behind the glass.', '/assets/img/photos/facade-day.webp'],
  prayer: ['Ground floor', 'Prayer <span class="it">area</span>', 'Maroon carpet with saf lines, prayer mats and the arched shelf.', '/assets/img/campus/prayer.webp', '/assets/video/prayer.mp4'],
  room1: ['Ground floor', 'Room <span class="it">1</span>', 'Projector up front, blue tablet-arm chairs, past papers worked on the screen.', '/assets/img/campus/classroom.webp', '/assets/video/classroom.mp4'],
  room5: ['First floor', 'Room <span class="it">5</span>', 'The bigger lecture room upstairs, where batches fill every row.', '/assets/img/campus/maths.webp', '/assets/video/maths.mp4'],
  study: ['First floor', 'Silent <span class="it">study</span>', 'A dedicated silent space to study. Desks along the wall, phones on silent.', '/assets/img/campus/study-room.webp', '/assets/video/study-room.mp4'],
  board: ['First floor', 'The <span class="it">boardroom</span>', 'Where the founders plan batches, tests and the O Level Morning Program.', '/assets/img/photos/boardroom.webp'],
  games: ['Outside', 'Game <span class="it">zone</span>', 'Table tennis and foosball under the arched roof. Home of the EVO Indoor Sports Tournament.', '/assets/img/campus/foosball.webp', '/assets/video/courtyard.mp4'],
  food: ['Outside', 'Chatakh', 'Your go-to food spot at EVO: the red kiosk in the courtyard.', '/assets/img/campus/food.webp', '/assets/video/food.mp4']
};
const list = $('#exList'), card = $('#exCard');
list.innerHTML = STOPS.map((s, i) => `<li><button data-go="${s.id}"><span class="n">${String(i + 1).padStart(2, '0')}</span><span class="nm">${INFO[s.id][1].replace(/<[^>]+>/g, '')}<small>${INFO[s.id][0]}</small></span></button></li>`).join('');
let ctl;
function show(id) {
  document.querySelectorAll('[data-go]').forEach(b => b.classList.toggle('on', b.dataset.go === id));
  ctl && ctl.goTo(id);
  window.EVOSnd && EVOSnd.tick && EVOSnd.tick();
  const d = INFO[id];
  if (!d) { card.hidden = true; return; }
  card.hidden = false;
  card.innerHTML = `<div class="ph" style="background-image:url(${d[3]})"></div><div class="tx"><span class="eyebrow" style="color:#ffb27a">${d[0]}</span><h3 class="d3">${d[1]}</h3><p>${d[2]}</p>${d[4] ? `<button class="btn sm glass" data-vid="${d[4]}">Watch the clip</button>` : ''}</div>`;
  card.classList.remove('in'); void card.offsetWidth; card.classList.add('in');
  window.EVOup && EVOup(card);
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-go]'); if (b) show(b.dataset.go);
  const v = e.target.closest('[data-vid]'); if (v && window.EVOvideo) EVOvideo(v.dataset.vid);
});
createCampus($('#exCv'), { explore: true }).then(c => { ctl = c; $('#exCv').classList.add('on'); $('#exLoad').classList.add('done'); c.exterior(); })
  .catch(err => { console.warn(err); $('#exLoad').innerHTML = '<img src="/assets/img/photos/facade-night.webp" alt="EVO Institute at night" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">'; });

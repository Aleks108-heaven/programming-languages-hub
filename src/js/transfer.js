/* Carry progress to another device: as a file, or as text where files are not possible. Nothing is sent anywhere. */
import {byId} from './dom.js';
import {t} from './i18n.js';
import {isoDay, today} from './schedule.js';
import {addProgress, fromFile, progress, scores, toFile} from './store.js';

/* A page on claude.ai runs in a frame where ordinary downloads are blocked; there the host saves the file, if it agrees to. */
const host = window.claude;
let hostFiles = null;
async function findHostFiles() {
  try { hostFiles = await host.use('downloads') } catch { /* saving is not offered here: saveFile shows the text instead */ }
}
if (host) findHostFiles();

const message = key => { const box = byId('moveMsg'); box.hidden = false; box.textContent = t(key) };
function showText() {
  byId('moveText').value = toFile(progress, scores, isoDay(today()));
  byId('moveMore').open = true;
}
async function saveFile() {
  const data = toFile(progress, scores, isoDay(today())), filename = `programming-languages-hub-${isoDay(today())}.json`;
  if (host) {
    try {
      await hostFiles.save({filename, data});
      message('moveSaved');
    } catch { showText(); message('moveUseText') }   // declined, or this view can't save files
    return;
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([data], {type: 'application/json'}));
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
  message('moveSaved');
}
export function drawTransfer(redraw) {
  const load = text => {
    const other = fromFile(text.trim());
    if (!other) { message('moveBad'); return }
    addProgress(other);
    redraw();
    message('moveLoaded');
    byId('moveMsg').focus({preventScroll: true});
  };
  byId('moveSave').onclick = saveFile;
  byId('moveOpen').onclick = () => byId('moveFile').click();
  byId('moveFile').setAttribute('aria-label', byId('moveOpen').textContent);
  byId('moveFile').onchange = async e => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 400_000) message('moveBad'); else load(await file.text());
    byId('moveFile').value = '';   // the same file can be chosen again
  };
  byId('moveCopy').onclick = () => {
    showText();
    byId('moveText').select();
    try { navigator.clipboard.writeText(byId('moveText').value).then(() => message('copied'), () => message('copyFailed')) } catch { message('copyFailed') }
  };
  byId('moveLoad').onclick = () => load(byId('moveText').value);
}

// main.js (part 1 - cross-platform speech + safer notifications/process handling)
const { initDatabase, saveVoiceRead } = require('./db');
const { app, BrowserWindow, ipcMain, screen, Notification } = require('electron');
const { execFile } = require('child_process');
const path = require('path');
const fs = require('fs');
const os = require('os');

const screenshot = require('screenshot-desktop');
const sharp = require('sharp');

let win;
let selectWin;

let captureRect = null;
let monitoring = false;
let pollTimer = null;
let busy = false;

// OCR memory
let lastOcrText = "";
let lastLinesRaw = [];
let spokenPairs = new Set();

// Speech queue
let speechQueue = [];
let speaking = false;
let sayProcess = null;
let sayStoppedManually = false;

function showTopNotification(title, body) {
  try {
    if (!Notification.isSupported()) return;

    const n = new Notification({
      title: String(title || 'Voice Orb'),
      body: String(body || '')
    });

    n.show();
  } catch (err) {
    console.error('Top notification failed:', err);
  }
}

function getPythonCommand() {
  return process.platform === 'win32' ? 'python' : 'python3';
}

function sendVoiceNotification(success, subject, body, sendEmail = true) {
  const safeBody = String(body || '');
  const previewLine = safeBody.split('\n')[2] || safeBody;

  if (!sendEmail) {
    showTopNotification(
      success ? 'Voice Orb' : 'Voice playback failed',
      success ? `Message spoken: ${previewLine}` : previewLine
    );
    return;
  }

  showTopNotification(
    success ? 'Voice Orb: Message Read' : subject,
    success ? `Message spoken: ${previewLine}` : previewLine
  );

  const pythonScript = path.join(__dirname, '..', '..', 'emai.py');
  const args = ['voice', success ? 'success' : 'fail', subject, sendEmail ? 'true' : 'false', safeBody];
  const pythonCmd = getPythonCommand();

  execFile(pythonCmd, [pythonScript, ...args], (err, stdout, stderr) => {
    if (err) {
      console.error('Failed to send voice notification:', err);
      if (stderr) console.error('stderr:', stderr);
      return;
    }
    if (stdout) console.log('Voice notification sent:', stdout);
  });
}

function stopSpeaking() {
  speechQueue = [];
  speaking = false;

  if (sayProcess) {
    sayStoppedManually = true;
    try {
      sayProcess.kill();
    } catch (err) {
      console.error('Failed to stop speech process:', err);
    }
    sayProcess = null;
  }
}

function enqueueSpeak(text) {
  const t = String(text || '').trim();
  if (!t) return;

  speechQueue.push(t);
  runSpeechQueue();
}

function getSpeechCommand(text) {
  const safeText = String(text || '');

  if (process.platform === 'darwin') {
    return {
      command: 'say',
      args: ['-v', 'Alex', '-r', '200', safeText]
    };
  }

  if (process.platform === 'win32') {
    const escapedText = safeText.replace(/'/g, "''");
    const psCommand = [
      'Add-Type -AssemblyName System.Speech;',
      '$speak = New-Object System.Speech.Synthesis.SpeechSynthesizer;',
      `$speak.Speak('${escapedText}');`
    ].join(' ');

    return {
      command: 'powershell',
      args: ['-Command', psCommand]
    };
  }

  return null;
}

function runSpeechQueue() {
  if (speaking) return;

  const next = speechQueue.shift();
  if (!next) return;

  const speechConfig = getSpeechCommand(next);

  if (!speechConfig) {
    console.error(`Speech is not supported on platform: ${process.platform}`);
    showTopNotification('Voice playback failed', `Unsupported platform: ${process.platform}`);
    return;
  }

  speaking = true;

  sayProcess = execFile(
    speechConfig.command,
    speechConfig.args,
    async (err) => {
      const spokenText = next;

      sayProcess = null;
      speaking = false;

      if (err) {
        const wasManuallyStopped = sayStoppedManually;

        if (wasManuallyStopped) {
          console.log('Speech was stopped intentionally:', spokenText);
          sayStoppedManually = false;
          runSpeechQueue();
          return;
        }

        console.error('Speech failed:', err);

        await saveVoiceRead(spokenText, 'fail');

        showTopNotification(
          'Voice playback failed',
          `Could not speak: ${spokenText}`
        );

        sendVoiceNotification(
          false,
          'Speech failed',
          [
            'Speech playback failed.',
            '',
            `Message: ${spokenText}`,
            `Error: ${err.message || String(err)}`,
            `Machine: ${os.hostname()}`,
            `Time: ${new Date().toString()}`
          ].join('\n'),
          false
        );

        runSpeechQueue();
        return;
      }

      sayStoppedManually = false;

      await saveVoiceRead(spokenText, 'success');

      showTopNotification(
        'Voice Orb: Message Read',
        `Message spoken: ${spokenText}`
      );

      sendVoiceNotification(
        true,
        'Message spoken',
        [
          'A message was spoken successfully.',
          '',
          `Message: ${spokenText}`,
          `Machine: ${os.hostname()}`,
          `Time: ${new Date().toString()}`
        ].join('\n'),
        true
      );

      runSpeechQueue();
    }
  );
}
// ---------- Helpers ----------

function isTimeOnlyLine(s) {
  const t = (s || '').trim();
  const re = /^(\d{1,2}[:.]\d{2})(\s?[APap][Mm])?$/;
  return re.test(t);
}

function normalizeRawLines(text) {
  return (text || "")
    .split('\n')
    .map(s => s.trim())
    .filter(Boolean);
}

function getNewLinesByDiff(oldArr, newArr) {
  const oldSet = new Set(oldArr);
  return newArr.filter(x => !oldSet.has(x));
}

function buildPairs(rawLines) {
  const pairs = [];

  for (let i = 0; i < rawLines.length; i++) {
    const line = (rawLines[i] || '').trim();
    if (!line) continue;
    if (isTimeOnlyLine(line)) continue;
    if (line.length <= 1) continue;

    const next = (rawLines[i + 1] || '').trim();
    const time = (next && isTimeOnlyLine(next)) ? next : "";

    pairs.push(time ? `${line}` : line);
  }

  return pairs;
}

function pickNewPairsToSpeak(rawLines, newRawLines) {
  const pairs = buildPairs(rawLines);
  if (pairs.length === 0) return [];

  const newSet = new Set(newRawLines);

  const matched = pairs.filter(p => {
    for (const nl of newSet) {
      if (p.includes(nl)) return true;
    }
    return false;
  });

  const candidates = matched.length > 0 ? matched : pairs.slice(-2);
  return candidates;
}

function getOcrBinaryPath() {
  const fileName = process.platform === 'win32' ? 'ocr.exe' : 'ocr';
  return path.join(__dirname, 'ocr', fileName);
}

function shouldWriteDebugCrop() {
  return false;
}

// ---------- Windows ----------

function createWindow() {
  const size = 50;
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;

  win = new BrowserWindow({
    width: size,
    height: size,
    x: width - size - 24,
    y: height - size - 80,
    frame: false,
    transparent: true,
    resizable: false,
    skipTaskbar: true,
    hasShadow: false,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  win.loadFile('index.html');
  win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  win.setAlwaysOnTop(true, 'screen-saver');
}

function openSelectOverlay() {
  if (selectWin) {
    selectWin.focus();
    return;
  }

  const display = screen.getPrimaryDisplay();
  const { x, y, width, height } = display.bounds;

  selectWin = new BrowserWindow({
    x,
    y,
    width,
    height,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    resizable: false,
    movable: false,
    fullscreenable: false,
    skipTaskbar: true,
    hasShadow: false,
    alwaysOnTop: true,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  selectWin.setAlwaysOnTop(true, 'screen-saver');
  selectWin.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  selectWin.loadFile('select.html');

  // Keep overlay interactive for selection
  selectWin.setIgnoreMouseEvents(false);

  selectWin.on('closed', () => {
    selectWin = null;
  });
}

function closeSelectOverlay() {
  if (selectWin) {
    selectWin.close();
    selectWin = null;
  }
}

// ---------- Monitoring ----------

function startMonitoring() {
  if (!captureRect) {
    stopSpeaking();

    const msg = "Viber area not selected. Right click the orb and select the Viber chat area.";

    enqueueSpeak(msg);
    showTopNotification("Voice Orb: Not Ready", "❌ " + msg);
    return;
  }

  if (monitoring) return;

  monitoring = true;
  busy = false;

  lastOcrText = "";
  lastLinesRaw = [];
  spokenPairs = new Set();

  stopSpeaking();
  enqueueSpeak("Monitoring started.");

  pollTimer = setInterval(pollOnce, 1000);

  setTimeout(() => {
    if (monitoring && lastLinesRaw.length === 0) {
      const msg = "No new messages detected. Please check Viber chat.";
      showTopNotification("Voice Orb: No Input", "❌ " + msg);
      sendVoiceNotification(false, "Voice Orb: No Input Detected", msg, true);
    }
  }, 1000);
}

function stopMonitoring() {
  if (!monitoring) return;

  monitoring = false;
  busy = false;

  if (pollTimer) {
    clearInterval(pollTimer);
    pollTimer = null;
  }

  stopSpeaking();
  enqueueSpeak("Monitoring stopped.");
}

async function pollOnce() {
  if (busy) return;
  busy = true;

  try {
    if (!captureRect) return;

    const imgBuf = await screenshot({ format: 'png' });

    const display = screen.getPrimaryDisplay();
    const scale = display.scaleFactor || 1;

    const r = captureRect;
    const left = Math.max(0, Math.round(r.x * scale));
    const top = Math.max(0, Math.round(r.y * scale));
    const width = Math.max(1, Math.round(r.width * scale));
    const height = Math.max(1, Math.round(r.height * scale));

    const cropBuf = await sharp(imgBuf)
      .extract({ left, top, width, height })
      .png()
      .toBuffer();

    if (shouldWriteDebugCrop()) {
      const debugPath = path.join(app.getPath('desktop'), 'voice_orb_debug_crop.png');
      fs.writeFileSync(debugPath, cropBuf);
    }

    const tmpPath = path.join(app.getPath('temp'), `voice_orb_crop_${Date.now()}.png`);
    fs.writeFileSync(tmpPath, cropBuf);

    const ocrBin = getOcrBinaryPath();

    const text = await new Promise((resolve) => {
      execFile(ocrBin, [tmpPath], { timeout: 8000 }, (err, stdout) => {
        try {
          fs.unlinkSync(tmpPath);
        } catch {}

        if (err) {
          console.error('OCR execution failed:', err);
          return resolve("");
        }

        resolve((stdout || "").trim());
      });
    });

    if (!monitoring) return;
    if (!text) return;

    if (text === lastOcrText) return;
    lastOcrText = text;

    const rawLines = normalizeRawLines(text);
    if (rawLines.length === 0) return;

    // First OCR snapshot = baseline only
    // Do NOT speak old messages already visible on screen
    if (lastLinesRaw.length === 0) {
      lastLinesRaw = rawLines;
      return;
    }

    const newRawLines = getNewLinesByDiff(lastLinesRaw, rawLines);
    lastLinesRaw = rawLines;

    if (newRawLines.length === 0) return;

    const toSpeakPairs = pickNewPairsToSpeak(rawLines, newRawLines);
    if (toSpeakPairs.length > 0) {
      const finalText = toSpeakPairs.join(". ");
      enqueueSpeak(finalText);
    }
  } catch (err) {
    console.error('pollOnce failed:', err);
  } finally {
    busy = false;
  }
}// ---------- App / IPC ----------

async function startApp() {
  try {
    await initDatabase();
    console.log('Database initialized successfully');
  } catch (err) {
    console.error('Failed to initialize database:', err);
  }

  createWindow();
}

app.whenReady().then(startApp);

ipcMain.on('move-window', (event, { dx, dy }) => {
  if (!win) return;

  const [x, y] = win.getPosition();
  win.setPosition(x + dx, y + dy);
});

ipcMain.on('toggle-speech', () => {
  if (monitoring) stopMonitoring();
  else startMonitoring();
});

ipcMain.on('start-select-area', () => openSelectOverlay());
ipcMain.on('select-cancel', () => closeSelectOverlay());

ipcMain.on('select-done', (event, rect) => {
  closeSelectOverlay();

  if (!rect) {
    stopSpeaking();

    const msg = "Selection cancelled. Please select the Viber chat area to start monitoring.";
    enqueueSpeak(msg);
    showTopNotification("Voice Orb: Selection Cancelled", "❌ " + msg);
    sendVoiceNotification(false, "Voice Orb: Selection Cancelled", msg, true);
    return;
  }

  let x = rect.x ?? rect.left ?? rect.x1 ?? 0;
  let y = rect.y ?? rect.top ?? rect.y1 ?? 0;

  let width = rect.width;
  let height = rect.height;

  if ((width == null || height == null) && rect.right != null && rect.bottom != null) {
    width = rect.right - x;
    height = rect.bottom - y;
  }

  if ((width == null || height == null) && rect.x2 != null && rect.y2 != null) {
    width = rect.x2 - x;
    height = rect.y2 - y;
  }

  x = Math.round(x);
  y = Math.round(y);
  width = Math.round(width || 0);
  height = Math.round(height || 0);

  if (width < 0) {
    x = x + width;
    width = Math.abs(width);
  }

  if (height < 0) {
    y = y + height;
    height = Math.abs(height);
  }

  if (width < 30 || height < 30) {
    stopSpeaking();

    const msg = "Selected area too small. Please select a larger Viber chat area.";
    enqueueSpeak(msg);
    showTopNotification("Voice Orb: Area Too Small", "❌ " + msg);
    sendVoiceNotification(false, "Voice Orb: Area Too Small", msg, true);
    return;
  }

  if (monitoring) stopMonitoring();

  captureRect = { x, y, width, height };

  lastOcrText = "";
  lastLinesRaw = [];
  spokenPairs = new Set();

  const orbSize = 50;
  const newX = Math.round(x + width - orbSize - 8);
  const newY = Math.round(y + 8);

  if (win) {
    win.setPosition(newX, newY);
  }

  stopSpeaking();
  enqueueSpeak("Capture area set. Click the orb to start monitoring.");
});
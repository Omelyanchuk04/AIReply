const { app, BrowserWindow } = require("electron");
const path = require("path");

const isDev = !app.isPackaged;

// --- 🔥 ТЮНІНГ ПРОДУКТИВНОСТІ ELECTRON ---
app.commandLine.appendSwitch("enable-gpu-rasterization");
app.commandLine.appendSwitch("enable-zero-copy");
app.commandLine.appendSwitch("ignore-gpu-blocklist");
app.commandLine.appendSwitch("disable-software-rasterizer");
app.commandLine.appendSwitch("disable-frame-rate-limit"); // 🔥 Для 120Hz екранів Mac
app.commandLine.appendSwitch("disable-gpu-vsync");

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      backgroundThrottling: false,
    },
  });

  win.loadURL(
    isDev
      ? "http://localhost:5173"
      : `file://${path.join(__dirname, "dist", "index.html")}`,
  );

  // 🔥 ВЛИВАЄМО ОПТИМІЗАЦІЮ ТІЛЬКИ В ДОДАТОК (Без змін у React)
  win.webContents.on("did-finish-load", () => {
    win.webContents.insertCSS(`
      * {
        -webkit-backface-visibility: hidden;
        backface-visibility: hidden;
      }
      div, button {
        will-change: transform, opacity, box-shadow, filter;
      }
    `);
  });
}

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

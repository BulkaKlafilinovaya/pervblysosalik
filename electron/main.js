import { app, BrowserWindow } from "electron";
import path from "path";

const isDev = !app.isPackaged;

function createWindow() {
	const win = new BrowserWindow({
		width: 800,
		height: 600,
		resizable: false,
		useContentSize: true,
		autoHideMenuBar: true,
		title: "Overlord Rising",
		webPreferences: {
			nodeIntegration: false,
			contextIsolation: true,
		},
	});

	if (isDev) {
		win.loadURL("http://localhost:5173");
	} else {
		win.loadFile(path.join(__dirname, "..", "dist", "index.html"));
	}
}

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
	if (process.platform !== "darwin") app.quit();
});

app.on("activate", () => {
	if (BrowserWindow.getAllWindows().length === 0) createWindow();
});


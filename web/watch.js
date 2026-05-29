const bs = require("browser-sync").create();
const chokidar = require("chokidar");
const { exec } = require("child_process");

console.log("Setting up live dev server...");

// Start BrowserSync
bs.init({
    server: {
        baseDir: "./web",
        middleware: function (req, res, next) {
            // Disable caching entirely so browser fetches new .love every time
            res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
            res.setHeader("Pragma", "no-cache");
            res.setHeader("Expires", "0");
            next();
        }
    },
    startPath: "/?n=1", 
    files: ["web/index.html", "web/style.css", "web/player.js"], 
    open: false,
    notify: true
});

function rebuildZippedGame() {
    console.log("[Love2D Web] Rebuilding nogame.love...");
    
    // Create the package cleanly
    const child = exec("rm -f web/nogame.love && zip -9 -r web/nogame.love . -x 'web/*' 'node_modules/*' '.git/*' '*package*' '.lu*' 'watch.js'", (err, stdout, stderr) => {
        if (err) {
            console.error("[Love2D Web] Build Error:", err);
            return;
        }
        
        console.log("[Love2D Web] Rebuild complete! Reloading page...");
        // Reload browser
        bs.reload();
    });
}

// Initial build
rebuildZippedGame();

let timer = null;
function debouncedRebuild() {
    clearTimeout(timer);
    timer = setTimeout(rebuildZippedGame, 200);
}

// Watch the current directory directly (ignoring web and node_modules)
chokidar.watch(".", {
    ignoreInitial: true,
    ignored: (path) => path.includes('web') || path.includes('node_modules') || path.includes('.git') || path.includes('package')
})
    .on("all", debouncedRebuild);

console.log("Watching for changes in game project...");

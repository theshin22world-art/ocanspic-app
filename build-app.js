/* dist2/opic-simulator.html → app/index.html  (PWA 메타·매니페스트·서비스 워커 등록을 <head> 에 끼워 넣는다) */
const fs = require('fs'), path = require('path');
const src = path.join(__dirname, '..', 'dist2', 'opic-simulator.html');
let html = fs.readFileSync(src, 'utf8');
const inject = [
  '<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=5,user-scalable=yes,viewport-fit=cover">',
  '<meta name="mobile-web-app-capable" content="yes">',
  '<meta name="apple-mobile-web-app-capable" content="yes">',
  '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">',
  '<meta name="apple-mobile-web-app-title" content="오캔스픽">',
  '<link rel="manifest" href="/manifest.webmanifest">',
  '<link rel="icon" type="image/png" href="/favicon.png">',
  '<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">',
  '<script>if("serviceWorker" in navigator){(function(){var had=!!navigator.serviceWorker.controller,rl=false;navigator.serviceWorker.addEventListener("controllerchange",function(){if(!had||rl)return;if(document.querySelector("#sc-exam.on,#sc-quiz.on"))return;rl=true;location.reload();});addEventListener("load",function(){navigator.serviceWorker.register("/sw.js",{updateViaCache:"none"}).then(function(r){try{r.update();}catch(e){}document.addEventListener("visibilitychange",function(){if(!document.hidden){try{r.update();}catch(e){}}});}).catch(function(){});});})();}</script>'
].join('\n');
// 기존 viewport 메타가 있으면 제거 후 새로 삽입
html = html.replace(/<meta name="viewport"[^>]*>\s*/i, '');
html = html.replace('<title>', inject + '\n<title>');
html = html.replace(/<title>[^<]*<\/title>/, '<title>오캔스픽</title>');
fs.writeFileSync(path.join(__dirname, 'index.html'), html);
const mediaSrc = path.join(__dirname, '..', 'src', 'media');
if (fs.existsSync(mediaSrc)) fs.cpSync(mediaSrc, path.join(__dirname, 'media'), { recursive: true, force: true });
console.log('app/index.html', (html.length / 1024 | 0) + 'KB');

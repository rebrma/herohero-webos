#!/bin/sh
':' //; if command -v node >/dev/null 2>&1; then exec node "$0" "$@"; fi; printf '%s\n' 'Install Node.js 20+ from https://nodejs.org/ and start again.' 'Nainstalujte Node.js 20+ z https://nodejs.org/ a spusťte instalátor znovu.' >&2; exit 1
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {spawnSync} = require('node:child_process');
const net = require('node:net');
const os = require('node:os');
const app = 'com.community.heroherotv';
const file = app + '_1.0.0_all.ipk';
let cs = false;
const t = (en, cz) => cs ? cz : en;

function ask(prompt) {
  process.stdout.write(prompt + ' ');
  const byte = Buffer.alloc(1);
  let answer = '';
  for (;;) {
    if (!fs.readSync(0, byte, 0, 1, null)) throw Error(t('Input closed.', 'Vstup byl ukončen.'));
    if (byte[0] === 10) return answer.trim();
    if (byte[0] !== 13) answer += String.fromCharCode(byte[0]);
    if (answer.length > 200) throw Error(t('Input is too long.', 'Příliš dlouhý vstup.'));
  }
}

function resolveCli(name) {
  for (const raw of (process.env.PATH || '').split(path.delimiter)) {
    const dir = raw.replace(/^"|"$/g,'');
    if (!path.isAbsolute(dir)) continue;
    if (process.platform === 'win32') {
      // The official global npm installation uses a .cmd shim. Start its JS entry
      // with the active Node executable, preserving the terminal without a shell.
      const entry = path.join(dir,'node_modules','@webos-tools','cli','bin',name+'.js');
      if (fs.existsSync(path.join(dir,name+'.cmd')) && fs.existsSync(entry))
        return [process.execPath,entry];
    } else {
      const entry = path.join(dir,name);
      try {fs.accessSync(entry,fs.constants.X_OK); if(fs.statSync(entry).isFile()) return [entry];} catch {}
    }
  }
  return null;
}

function findCommands(names) {
  const found = Object.fromEntries(names.map(name=>[name,resolveCli(name)]));
  if (Object.values(found).every(Boolean)) return found;
  const base = process.platform==='win32' ? (process.env.LOCALAPPDATA || path.join(os.homedir(),'AppData','Local'))
    : process.platform==='darwin' ? path.join(os.homedir(),'Library','Caches') : (process.env.XDG_CACHE_HOME || path.join(os.homedir(),'.cache'));
  const prefix=path.join(base,'Herohero-LG','cli-3.2.6');
  const pkg=path.join(prefix,'node_modules','@webos-tools','cli');
  function load() {
    try {
      if (JSON.parse(fs.readFileSync(path.join(pkg,'package.json'),'utf8')).version!=='3.2.6') return null;
      const entries=names.map(name=>[name,[process.execPath,path.join(pkg,'bin',name+'.js')]]);
      return entries.every(([,cmd])=>fs.existsSync(cmd[1])) ? Object.fromEntries(entries) : null;
    } catch {return null;}
  }
  const cached=load();
  if (cached) return cached;
  console.log(t('LG webOS CLI is needed. Download @webos-tools/cli@3.2.6 with npm to your user cache?', 'Je potřeba LG webOS CLI. Stáhnout @webos-tools/cli@3.2.6 pomocí npm do vaší uživatelské cache?'));
  if (!['y','yes','a','ano'].includes(ask(t('Download [y/N]:','Stáhnout [a/N]:')).toLowerCase()))
    throw Error(t('To install it yourself:', 'Pro vlastní instalaci použijte:')+' npm install --global @webos-tools/cli@3.2.6');
  const args=['install','--prefix',prefix,'--no-audit','--no-fund','--loglevel=error','@webos-tools/cli@3.2.6'];
  let exe='npm';
  if (process.platform==='win32') {
    const dirs=[path.dirname(process.execPath),...(process.env.PATH||'').split(path.delimiter)].map(d=>d.replace(/^"|"$/g,'')).filter(d=>path.isAbsolute(d));
    const npm=dirs.map(d=>path.join(d,'node_modules','npm','bin','npm-cli.js')).find(f=>fs.existsSync(f));
    if (!npm) throw Error(t('Install Node.js with npm from https://nodejs.org/', 'Nainstalujte Node.js včetně npm z https://nodejs.org/'));
    exe=process.execPath;args.unshift(npm);
  }
  const result=spawnSync(exe,args,{stdio:'inherit'});
  const commands=result.status===0 && load();
  if (!commands) throw Error(t('LG CLI setup failed.', 'Instalace LG CLI selhala.'));
  return commands;
}

function main() {
  console.log('Herohero TV · LG webOS · 1.0.0\n1  English\n2  Čeština');
  let lang;
  do { lang = ask('1 / 2 [1]'); } while (!['','1','2'].includes(lang));
  cs = lang === '2';
  if (+process.versions.node.split('.')[0] < 20) throw Error(t('Install Node.js 20 or newer.','Nainstalujte Node.js 20 nebo novější.'));
  const dir = process.env.HEROHERO_LG_BUNDLE_DIR || __dirname;
  const pkg = path.join(dir,file);
  if (!fs.existsSync(pkg) || !fs.statSync(pkg).isFile() || !fs.statSync(pkg).size)
    throw Error(t('Place the release package beside this installer:', 'Umístěte balíček z vydání vedle instalátoru:')+' '+file);

  const commands = findCommands(['ares-config','ares-setup-device','ares-novacom','ares-device','ares-install','ares-launch']);
  function run(name,args,capture=false) {
    const [exe,...prefix] = commands[name];
    const result = spawnSync(exe,[...prefix,...args],{cwd:dir,stdio:capture?['ignore','pipe','pipe']:'inherit',encoding:'utf8'});
    if (result.error || result.status !== 0) throw Error(name+' '+t('failed. Check the TV and rerun the installer.','selhal. Zkontrolujte TV a spusťte instalátor znovu.'));
    return result.stdout || '';
  }
  if (!/\btv\s*$/im.test(run('ares-config',['-c'],true)))
    throw Error(t('Select the LG TV profile, then restart:', 'Zvolte profil LG TV a pak instalátor spusťte znovu:')+' ares-config -p tv');

  console.log(t('On your LG TV, install Developer Mode from Apps, sign in with an LG developer account, enable Dev Mode Status and restart the TV. Reopen Developer Mode, switch on Key Server and keep its screen open. Use the same network on your computer.','Na LG TV nainstalujte z Apps aplikaci Developer Mode, přihlaste se účtem vývojáře LG, zapněte Dev Mode Status a restartujte TV. Znovu otevřete Developer Mode, zapněte Key Server a ponechte tuto obrazovku otevřenou. Počítač připojte ke stejné síti.'));
  const ip = ask(t('TV IPv4 address:', 'IPv4 adresa TV:'));
  if (!net.isIPv4(ip)) throw Error(t('Invalid IPv4 address.', 'Neplatná IPv4 adresa.'));
  const alias = 'herohero-lg-'+ip.replaceAll('.','-');
  console.log(t('1/4  Configure TV','1/4  Nastavení TV'));
  const listed = run('ares-setup-device',['--list'],true).split(/\r?\n/);
  const existing = listed.find(line => line.trim().split(/\s+/)[0]===alias);
  if (existing) {
    if (!existing.trim().split(/\s+/).includes('prisoner@'+ip+':9922'))
      throw Error(t('Existing CLI device name points elsewhere. Review it in ares-setup-device.', 'Název zařízení v CLI odkazuje jinam. Zkontrolujte jej v ares-setup-device.'));
  } else {
    run('ares-setup-device',['--add',alias,'-i','username=prisoner','-i','host='+ip,'-i','port=9922'],true);
  }
  console.log(t('2/4  Enter the passphrase displayed on the TV at the LG CLI prompt below.','2/4  Do výzvy LG CLI níže zadejte párovací kód z obrazovky TV.'));
  run('ares-novacom',['--device',alias,'--getkey']);
  run('ares-device',['--device',alias,'--system-info'],true);
  console.log(t('3/4  Install Herohero TV','3/4  Instalace Herohero TV'));
  run('ares-install',['--device',alias,file]);
  console.log(t('4/4  Launch Herohero TV','4/4  Spuštění Herohero TV'));
  run('ares-launch',['--device',alias,app]);
  console.log(t('Herohero TV launched. Sign in on the TV.','Herohero TV byla spuštěna. Přihlaste se na TV.'));
}
try { main(); } catch (e) { console.error(e.message); process.exitCode = 1; }

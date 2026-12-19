"""Offline Windows/Unix integration tests. Only isolated, simulated CLI commands run."""
from pathlib import Path
import tempfile, shutil, os, sys, subprocess, json, shlex

here = Path(__file__).resolve().parent
win = os.name == 'nt'
node = shutil.which('node')
tools = ['ares-config','ares-setup-device','ares-novacom','ares-device','ares-install','ares-launch']
app = 'com.community.heroherotv'
package = app + '_1.0.0_all.ipk'
ip = '192.0.2.1'
alias = 'herohero-lg-192-0-2-1'
js = """#!/usr/bin/env node
const fs=require('fs'),p=require('path'),name=p.basename(process.argv[1]).replace(/\\.js$/,'');
const a=process.argv.slice(2);
fs.appendFileSync(process.env.QA_EVENTS,JSON.stringify([name,...a])+'\\n');
if (name===process.env.QA_FAIL)process.exit(17);
if(name==='ares-config')console.log('Current profile set to '+(process.env.QA_PROFILE||'tv'));
if(name==='ares-setup-device' && a[0]==='--list' && process.env.QA_REPEAT)
 console.log('herohero-lg-192-0-2-1 (default) prisoner@'+(process.env.QA_CONFLICT?'192.0.2.5':'192.0.2.1')+':9922 ssh tv');
if(name==='ares-novacom' && fs.readFileSync(0,'utf8').trim()!=='example-only')process.exit(12);
if(name==='ares-install' && !fs.existsSync(a.at(-1)))process.exit(13);
"""
with tempfile.TemporaryDirectory(prefix='LG setup test ') as folder:
    root = Path(folder)
    bin = root/'mock tools'; bin.mkdir()
    runtime = bin/('node.exe' if win else 'node')
    if win:
        shutil.copy2(node,runtime)
    else:
        # Host runtimes can depend on libraries installed relative to their executable.
        runtime.write_text("#!/bin/sh\nexec " + shlex.quote(node) + ' "$@"\n')
        runtime.chmod(0o755)
    def make_cli(base,global_cli):
        modules=base/'node_modules/@webos-tools/cli'; scripts=modules/'bin'; scripts.mkdir(parents=True)
        (modules/'package.json').write_text('{"version":"3.2.6"}')
        for cmd in tools:
            (scripts/(cmd+'.js')).write_text(js)
            if global_cli:
                if win: (bin/(cmd+'.cmd')).touch()
                else:
                    shim=bin/cmd;shim.write_text(js);shim.chmod(0o755)
    make_cli(bin,True)
    releases=root/'release with spaces';releases.mkdir()
    (releases/package).write_bytes(b'simulated package')
    if win: shutil.copy2(here/'Herohero-LG-Setup.exe',releases)
    shutil.copy2(here/'Herohero-LG-Setup.cjs',releases)
    terminal=[str(runtime),str(releases/'Herohero-LG-Setup.cjs')]
    exe=[str(releases/'Herohero-LG-Setup.exe')] if win else terminal
    events=root/'events'
    env=dict(os.environ,PATH=str(bin),QA_EVENTS=str(events),LOCALAPPDATA=str(root/'local'),XDG_CACHE_HOME=str(root/'cache'),HOME=str(root/'home'))
    for k in ('HEROHERO_LG_BUNDLE_DIR','QA_REPEAT','QA_PROFILE','QA_CONFLICT','QA_FAIL'):env.pop(k,None)
    def simulate(command,params=None,answers=None,ok=True):
        events.write_text('')
        r=subprocess.run(command,input=answers or ('2\n'+ip+'\nexample-only\n'),text=True,encoding='utf8',errors='replace',env={**env,**(params or {})},cwd=root,capture_output=True,timeout=25)
        assert (r.returncode==0)==ok,(r.returncode,r.stdout,r.stderr)
        assert 'example-only' not in r.stdout+r.stderr+events.read_text()
        return [json.loads(v) for v in events.read_text().splitlines()]
    normal=[[tools[0],'-c'],[tools[1],'--list'],[tools[1],'--add',alias,'-i','username=prisoner','-i','host='+ip,'-i','port=9922'],[tools[2],'--device',alias,'--getkey'],[tools[3],'--device',alias,'--system-info'],[tools[4],'--device',alias,package],[tools[5],'--device',alias,app]]
    assert simulate(exe)==normal
    assert simulate(terminal,{'QA_REPEAT':'1'},'1\n'+ip+'\nexample-only\n')==normal[:2]+normal[3:]
    assert simulate(exe,{'QA_REPEAT':'1','QA_CONFLICT':'1'},ok=False)==normal[:2]
    assert simulate(exe,{'QA_PROFILE':'ose'},ok=False)==normal[:1]
    assert simulate(exe,answers='1\n192.0.2.1&bad\n',ok=False)==normal[:1]
    for index,name in enumerate(tools):
        rows=simulate(exe,{'QA_FAIL':name},ok=False)
        assert rows[-1][0]==name and all(row[0] not in tools[index+1:] for row in rows)
    # Bootstrap uses only a local fake npm, which copies our fake package into its private cache.
    for name in tools:
        (bin/(name+'.cmd' if win else name)).unlink()
    npm_js="""#!/usr/bin/env node
const fs=require('fs'),p=require('path'),args=process.argv.slice(2);
if(args.at(-1)!=='@webos-tools/cli@3.2.6')process.exit(2);
const dst=p.join(args[args.indexOf('--prefix')+1],'node_modules/@webos-tools/cli');
fs.mkdirSync(dst,{recursive:true});fs.cpSync(process.env.QA_SOURCE,dst,{recursive:true});
"""
    npm=(bin/'node_modules/npm/bin/npm-cli.js') if win else (bin/'npm')
    npm.parent.mkdir(parents=True,exist_ok=True);npm.write_text(npm_js);npm.chmod(0o755)
    assert simulate(exe,answers='1\nn\n',ok=False)==[]
    assert simulate(exe,{'QA_SOURCE':str(bin/'node_modules/@webos-tools/cli')},'1\ny\n'+ip+'\nexample-only\n')==normal
    assert simulate(exe)==normal
    (releases/package).unlink()
    assert simulate(exe,ok=False)==[]
print('PASS: both languages, configure, existing target, pair via child stdin, install, launch, stage failures, validation, spaces, optional npm bootstrap/decline and cache reuse.')

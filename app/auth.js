/* The Firebase API key identifies Herohero's public web client. */
(function () {
  'use strict';
  var t = TVI18n.t;
  const clientKey = 'AIzaSyAyRuph71fyUAixh43yQ92ThJ3Bpq1t81A';
  const sessionKey = 'hh.session.v1';
  const deviceKey = 'hh.installation';
  let bearer = '', userId = '', expiresAt = 0, generation = 0, pendingRefresh;

  function deviceId() {
    let id = localStorage.getItem(deviceKey);
    if (!id) {
      const bytes = crypto.getRandomValues(new Uint8Array(16));
      id = Array.from(bytes, b => ('0' + b.toString(16)).slice(-2)).join('');
      localStorage.setItem(deviceKey, id);
    }
    return id;
  }
  async function json(url, options) {
    const response = await fetch(url, Object.assign({ credentials: 'omit' }, options));
    if (!response.ok) {
      const error = new Error('HTTP ' + response.status);
      error.status = response.status;
      throw error;
    }
    return response.json();
  }
  const jsonHeaders = {'Content-Type': 'application/json'};
  async function verify(idToken, revision) {
    const result = await call('verify', {token:idToken,device:deviceId()});
    if (!result.accessToken || !result.userId) throw new Error(t('authRejected'));
    const viewer = await readQuery('viewer', {}, result.accessToken);
    if (!viewer.data || !viewer.data.viewer || viewer.data.viewer.id !== result.userId)
      throw new Error(t('accountUnverified'));
    if (revision !== generation) throw new Error(t('accountChanged'));
    // Use exp only to schedule renewal. The service validates the actual session.
    let expiry = Date.now() + 300000;
    try {
      const encoded = result.accessToken.split('.')[1].replace(/-/g,'+').replace(/_/g,'/');
      const timestamp = Number(JSON.parse(atob(encoded)).exp);
      if (timestamp > 0) expiry = timestamp * 1000;
    } catch (_) {}
    expiresAt = expiry;
    bearer = result.accessToken;
    userId = result.userId;
  }
  async function login(email, password) {
    const revision = ++generation;
    const account = await json('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=' + clientKey, {
      method:'POST', headers:jsonHeaders,
      body:JSON.stringify({email, password, returnSecureToken:true, clientType:'CLIENT_TYPE_WEB'})
    });
    await verify(account.idToken, revision);
    localStorage.setItem(sessionKey, account.refreshToken);
    return true;
  }
  async function renew() {
    const revision = generation;
    const saved = localStorage.getItem(sessionKey);
    if (!saved) return false;
    const tokens = await json('https://securetoken.googleapis.com/v1/token?key=' + clientKey, {
      method:'POST', headers:{'Content-Type':'application/x-www-form-urlencoded'},
      body:'grant_type=refresh_token&refresh_token=' + encodeURIComponent(saved)
    });
    if (revision !== generation || saved !== localStorage.getItem(sessionKey)) return false;
    localStorage.setItem(sessionKey,tokens.refresh_token || saved);
    await verify(tokens.id_token, revision);
    return true;
  }
  function restore() {
    if (!pendingRefresh) pendingRefresh = renew().finally(() => { pendingRefresh = null; });
    return pendingRefresh;
  }
  function call(method, parameters) {
    return new Promise((resolve,reject) => {
      webOS.service.request('luna://com.community.heroherotv.service/', {
        method, parameters,
        onSuccess(result) {
          if (result.status >= 200 && result.status < 300) return resolve(result.body);
          const error = new Error(t('apiHttp', {status:result.status}));
          error.status = result.status;
          reject(error);
        },
        onFailure() { reject(new Error(t('apiError'))); }
      });
    });
  }
  function readQuery(key, variables, access) {
    return call('query', {key,variables,access:access || '',device:deviceId()});
  }
  async function query(key, variables) {
    const revision = generation;
    if (bearer && Date.now() >= expiresAt - 30000 && !(await restore())) throw new Error(t('signInAgain'));
    let result = await readQuery(key, variables, bearer);
    if (revision !== generation) throw new Error(t('accountChanged'));
    const unauthorized = (result.errors || []).some(e => e.extensions && e.extensions.code === 'UNAUTHORIZED');
    if (bearer && unauthorized && await restore()) result = await readQuery(key, variables, bearer);
    if (revision !== generation) throw new Error(t('accountChanged'));
    return result;
  }
  async function logout() {
    generation++;
    bearer = '';
    userId = '';
    expiresAt = 0;
    localStorage.removeItem(sessionKey);
  }
  window.HeroAuth = {login,logout,restore,query,get userId(){return userId;}};
}());

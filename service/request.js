'use strict';

const https = require('https');
const URL = require('url').URL;
const queries = require('./queries');
const base = 'https://svc-prod.herohero.co';
const maxBytes = 2 * 1024 * 1024;

function token(value) {
  return typeof value === 'string' && value.length <= 16384 && /^[A-Za-z0-9._-]+$/.test(value);
}

function request(method, p) {
  if (!p || typeof p.device !== 'string' || !/^[a-f0-9]{32}$/.test(p.device)) {
    throw new Error('Invalid device');
  }
  const headers = {'Content-Type':'application/json','X-Device-Id':p.device};
  let url, body;
  if (method === 'verify' && token(p.token)) {
    url = new URL('/auth/v1/firebase/verify', base);
    body = JSON.stringify({token:p.token});
  } else if (method === 'query' && typeof p.key === 'string' && Object.prototype.hasOwnProperty.call(queries,p.key)) {
    if (!p.variables || typeof p.variables !== 'object' || Array.isArray(p.variables) ||
        JSON.stringify(p.variables).length > 4096 ||
        ('first' in p.variables && (!Number.isInteger(p.variables.first) || p.variables.first < 1 || p.variables.first > 20))) {
      throw new Error('Invalid variables');
    }
    const operation = {query:queries[p.key],variables:p.variables};
    url = new URL('/graphql/', base);
    if (p.access) {
      if (!token(p.access)) throw new Error('Invalid session');
      headers.Cookie = 'accessToken2=' + p.access;
      headers['Cache-Control'] = 'no-store';
      url.searchParams.set('query',operation.query);
      url.searchParams.set('variables',JSON.stringify(operation.variables));
    } else {
      body = JSON.stringify(operation);
    }
  } else {
    throw new Error('Unknown operation');
  }
  return new Promise((resolve,reject) => {
    const req = https.request({
      hostname:url.hostname, port:443, path:url.pathname + url.search,
      method:body ? 'POST' : 'GET', headers
    }, res => {
      // Only a direct JSON response from the fixed first-party service is accepted.
      if (res.statusCode < 200 || res.statusCode >= 300) {
        res.resume();
        resolve({returnValue:true,status:res.statusCode,body:null});
        return;
      }
      const chunks = [];
      let size = 0;
      res.on('data', chunk => {
        size += chunk.length;
        if (size > maxBytes) req.destroy(new Error('Response too large'));
        else chunks.push(chunk);
      });
      res.on('error',reject);
      res.on('aborted',() => reject(new Error('Incomplete response')));
      res.on('end',() => {
        try {
          const result = JSON.parse(Buffer.concat(chunks).toString('utf8'));
          resolve({returnValue:true,status:res.statusCode,body:result});
        } catch (error) { reject(error); }
      });
    });
    const timer = setTimeout(() => req.destroy(new Error('Timeout')),18000);
    req.once('close',() => clearTimeout(timer));
    req.once('error',reject);
    req.end(body);
  });
}

module.exports = request;

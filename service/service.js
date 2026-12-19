'use strict';

const Service = require('webos-service');
const request = require('./request');
const service = new Service('com.community.heroherotv.service');
['query','verify'].forEach(method => {
  service.register(method,async message => {
    try {
      const result = await request(method,message.payload);
      message.respond(result);
    } catch (_) {
      message.respond({returnValue:false,errorCode:1,errorText:'Herohero request failed'});
    }
  });
});

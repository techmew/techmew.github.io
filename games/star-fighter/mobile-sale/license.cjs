'use strict';
const {keyFrom,issue}=require('./server.cjs');
const crypto=require('node:crypto');
if(process.argv[2]==='new-key'){
 console.log(crypto.randomBytes(32).toString('hex'));
}else if(process.argv[2]==='issue'){
 const code=issue(keyFrom(process.env.SF_LICENSE_KEY));
 console.log('Access code: '+code);
 console.log('Revocation ID: '+code.split('.')[1]);
}else{
 console.error('Usage: node license.cjs new-key | issue');process.exitCode=1;
}

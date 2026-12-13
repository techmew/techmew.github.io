// The inline browser script receives this real module via window.OtodamaGrowth.
const fs = require('node:fs');
const vm = require('node:vm');
const moduleFixture = {exports: {}};
vm.runInNewContext(fs.readFileSync(__dirname+'/progression-v134.js', 'utf8'),
  {module: moduleFixture}, {filename: 'progression-v134.js'});
module.exports = moduleFixture.exports;

let Ajv;
try { Ajv = require('ajv'); } catch (_) {
  try { Ajv = require('../../code/node_modules/ajv'); } catch (_) {
    Ajv = require('../node_modules/ajv');
  }
}
const fs = require('fs');
const path = require('path');
const dir = __dirname;
const read = f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
const ajv = new Ajv({allErrors: true, strict: false});

const schemas = {
  rules: read('rules_corpus.schema.json'),
  divergence: read('divergence_benchmark.schema.json'),
  bibliography: read('bibliography.schema.json')
};

const data = {
  rules: read('rules_corpus.json'),
  divergence: read('divergence_benchmark.json'),
  bibliography: read('bibliography.json')
};

Object.keys(schemas).forEach(key => {
  const validate = ajv.compile(schemas[key]);
  const valid = validate(data[key]);
  console.log(key + ': ' + (valid ? 'VALID' : 'INVALID'));
  if (!valid) {
    console.log(JSON.stringify(validate.errors, null, 2));
  }
});
import assert from 'node:assert';import {scoreLead} from '../public/leads.js';
assert.ok(scoreLead({tier:2,tags:{name:'X',phone:'1'}}).score>=50);

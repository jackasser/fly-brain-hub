import test from 'node:test';
import assert from 'node:assert/strict';
import {eventFor, interpolate} from './effects.mjs';
const a={eaten:1,mistakes:2,missed:0,completed:1};
test('polling same state never repeats events',()=>assert.equal(eventFor(a,{...a}),null));
test('success and misses are based on counters',()=>{
 assert.equal(eventFor(a,{...a,eaten:2,completed:2}),'eat');
 assert.equal(eventFor(a,{...a,mistakes:3}),'wrong');
 assert.equal(eventFor(a,{...a,missed:1,completed:2}),'miss');
});
test('first observation and restart do not fabricate success',()=>{
 assert.equal(eventFor(null,a),null);
 assert.equal(eventFor(a,{eaten:0,mistakes:0,missed:0,completed:0}),'reset');
});
test('interpolation clamps endpoints and respects reduced motion',()=>{
 assert.equal(interpolate(400,100,-20,false),400);
 assert.equal(interpolate(400,100,500,false),100);
 assert.equal(interpolate(400,100,0,true),100);
 assert.ok(interpolate(400,100,80,false)<400);
});

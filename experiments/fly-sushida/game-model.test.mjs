import {test} from 'node:test';
import assert from 'node:assert/strict';
import {FeedingGame,FOODS} from './game-model.mjs';

test('correct letters feed a fly; wrong keys never advance',()=>{
  const g=new FeedingGame();g.start(0);
  const word=g.food.word;
  g.key('?',100);assert.equal(g.progress,0);assert.equal(g.mistakes,1);
  for(const key of word)g.key(key,200);
  assert.equal(g.eaten,1);assert.ok(g.score>0);assert.equal(g.itemId,2);
});
test('expiry misses a food, resets combo, and creates a new item',()=>{
  const g=new FeedingGame();g.start(0);g.combo=3;g.update(8100);
  assert.equal(g.missed,1);assert.equal(g.combo,0);assert.equal(g.itemId,2);
});
test('60 seconds ends the round; input after end is ignored',()=>{
  const g=new FeedingGame();g.start(0);g.update(60000);
  assert.equal(g.phase,'finished');const score=g.score;g.key('a',61000);assert.equal(g.score,score);
});
test('stop freezes round and restarting clears all scores',()=>{
  const g=new FeedingGame();g.start(0);g.score=100;g.stop(500);
  assert.equal(g.phase,'stopped');g.start(1000);assert.equal(g.score,0);assert.equal(g.mistakes,0);assert.equal(g.remaining(1000),60);
});
test('food vocabulary is original and supported; repeated words have unique item ids',()=>{
  assert.ok(FOODS.length>=12);assert.ok(FOODS.every(f=>/^[a-z-]+$/.test(f.word)));
  const g=new FeedingGame([FOODS[0]]);g.start(0);const id=g.itemId;
  for(const key of g.food.word)g.key(key,100);
  assert.equal(g.food.word,FOODS[0].word);assert.equal(g.itemId,id+1);
});

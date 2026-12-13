import test from 'node:test';import assert from 'node:assert/strict';import {gamepadKeys} from '../js/input.js';
test('gamepad deadzone and movement',()=>{assert.equal(gamepadKeys({axes:[.1,.1],buttons:[]}).size,0);assert.ok(gamepadKeys({axes:[-.8,-.8],buttons:[]}).has('KeyW'));assert.ok(gamepadKeys({axes:[-.8,-.8],buttons:[]}).has('KeyA'));});
test('gamepad attack mapping',()=>{assert.ok(gamepadKeys({axes:[],buttons:[{}, {pressed:true}]}).has('KeyJ'));assert.equal(gamepadKeys(null).size,0);});

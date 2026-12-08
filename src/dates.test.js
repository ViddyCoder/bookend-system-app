// npm test  (uses Node's built-in test runner)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { clampDay, isDayInput, isValidDate, stepDate } from './dates.js'

test('valid days depend on the month, and Feb 29 is included', () => {
  assert.ok(isValidDate('2', '29'))
  assert.ok(!isValidDate('2', '30'))
  assert.ok(isValidDate('1', '31'))
  assert.ok(!isValidDate('4', '31'))
  assert.ok(!isValidDate('5', '0'))
  assert.ok(!isValidDate('13', '1'))
})

test('the day box only accepts days in the month', () => {
  assert.ok(isDayInput('29', '2'))
  assert.ok(!isDayInput('30', '2'))
  assert.ok(isDayInput('0', '2'), '"0" is allowed on the way to "05"')
  assert.ok(!isDayInput('00', '2'))
  assert.ok(isDayInput('31', ''))
})

test('changing the month lowers a day that is past its end', () => {
  assert.equal(clampDay('31', '2'), '29')
  assert.equal(clampDay('31', '4'), '30')
  assert.equal(clampDay('15', '2'), '15')
})

test('stepping rolls into the next and previous month', () => {
  assert.deepEqual(stepDate('1', '31', 1), { month: '2', day: '01' })
  assert.deepEqual(stepDate('2', '28', 1), { month: '2', day: '29' })
  assert.deepEqual(stepDate('2', '29', 1), { month: '3', day: '01' })
  assert.deepEqual(stepDate('12', '31', 1), { month: '1', day: '01' })
  assert.deepEqual(stepDate('3', '01', -1), { month: '2', day: '29' })
  assert.deepEqual(stepDate('1', '1', -1), { month: '12', day: '31' })
  assert.deepEqual(stepDate('4', '', 1), { month: '4', day: '01' })
  assert.deepEqual(stepDate('4', '', -1), { month: '4', day: '30' })
  assert.deepEqual(stepDate('', '', 1), { month: '1', day: '01' })
})

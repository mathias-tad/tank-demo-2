import assert from 'node:assert/strict'
import test from 'node:test'
import {
  alarmData,
  latencyData,
  ridgelineData,
  rssiData,
  tankLevelData,
  uptimeData,
} from './mockData.js'

test('tankLevelData has 168 hourly points within 35-52ft', () => {
  assert.equal(tankLevelData.length, 168)
  for (const pt of tankLevelData) {
    assert.equal(typeof pt.timestamp, 'string')
    assert.ok(pt.value >= 35 && pt.value <= 52, `Out of range: ${pt.value}`)
  }
})

test('ridgelineData has 17 daily objects each with 24 readings within 35-52ft', () => {
  assert.equal(ridgelineData.length, 17)
  assert.equal(ridgelineData[0].date, '11/01/26')
  for (const day of ridgelineData) {
    assert.equal(typeof day.date, 'string')
    assert.equal(day.values.length, 24)
    for (const v of day.values) {
      assert.ok(v >= 35 && v <= 52, `Out of range: ${v}`)
    }
  }
})

test('30-day telemetry arrays have length 30 and expected bounds', () => {
  assert.equal(rssiData.length, 30)
  for (const v of rssiData) assert.ok(v >= -85 && v <= -65)

  assert.equal(latencyData.length, 30)
  for (const v of latencyData) assert.ok(v >= 0.8 && v <= 2.1)

  assert.equal(uptimeData.length, 30)
  for (const v of uptimeData) assert.ok(v >= 95 && v <= 100)

  assert.equal(alarmData.length, 30)
  for (const v of alarmData) assert.ok(v >= 0 && v <= 8)
})

import {after, test} from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';

process.env.BOOKING_DB_PATH = ':memory:';
process.env.BOOKING_PORT = '0';
const {server} = await import('../server/index.js');
const {db} = await import('../server/db.js');
if (!server.listening) await once(server, 'listening');
const url = 'http://127.0.0.1:' + server.address().port + '/api/bookings';
after(() => {
  server.close();
  db.close();
});

const rows = () => db.prepare('SELECT * FROM bookings ORDER BY id').all();
const active = async () => (await fetch(url)).json();
const create = (roomId, date, startTime, endTime) => fetch(url, {
  method: 'POST',
  body: JSON.stringify({roomId, owner: 'Nam', title: 'Họp nhóm', date, startTime, endTime}),
});
const edit = (id, startTime, endTime, extra = {}) => fetch(url + '/' + id + '/reschedule', {
  method: 'PATCH', body: JSON.stringify({startTime, endTime, ...extra}),
});

async function expectRejection(request, message, status = 400) {
  const before = rows();
  const response = await request();
  assert.equal(response.status, status);
  assert.match((await response.json()).error, message);
  assert.deepEqual(rows(), before);
}

for (const [id, room, maxHours] of [[1, 'Sen', 2], [2, 'Trúc', 2], [3, 'Mai', 4]]) {
  const start = maxHours === 4 ? '08:00' : '09:00';
  const end = maxHours === 4 ? '12:00' : '11:00';
  const tooLong = maxHours === 4 ? '12:01' : '11:01';
  const limit = new RegExp('tối đa ' + maxHours + ' giờ');
  for (const [day, from, to, error] of [
    [1, '09:00', '09:14', /ít nhất 15 phút/],
    [2, '09:00', '09:15', null],
    [3, start, end, null],
    [4, start, tooLong, limit],
    ...(maxHours === 4
      ? [[5, '09:00', '11:00', null], [6, '09:00', '11:01', null]]
      : [[5, '08:00', '12:00', limit], [6, '08:00', '12:01', limit]]),
  ]) {
    const date = '2027-01-0' + day;
    test(room + ' | đặt mới ' + from + '–' + to, async () => {
      const request = () => create(String(id), date, from, to);
      if (error) return expectRejection(request, error);
      assert.equal((await request()).status, 201);
      const saved = (await active()).filter(b => b.roomId === id && b.date === date);
      assert.deepEqual(saved.map(b => [b.startTime, b.endTime]), [[from, to]]);
    });
    test(room + ' | đổi giờ ' + from + '–' + to, async () => {
      const editDate = '2027-02-0' + day;
      assert.equal((await create(id, editDate, '13:00', '14:00')).status, 201);
      const old = rows().at(-1);
      const request = () => edit(old.id, from, to);
      if (error) return expectRejection(request, error);
      const response = await request();
      assert.equal(response.status, 200);
      const {booking} = await response.json();
      assert.notEqual(booking.id, old.id);
      assert.ok(rows().find(b => b.id === old.id).cancelled_at);
      const saved = (await active()).filter(b => b.roomId === id && b.date === editDate);
      assert.deepEqual(saved, [{id: booking.id, roomId: id, roomName: 'Phòng ' + room,
        owner: old.owner, title: old.title, date: editDate, startTime: from, endTime: to}]);
    });
  }
}

test('AC4 | lịch Sen 09:00–10:00 còn nguyên khi đổi sang 08:00–12:00', async () => {
  const old = (await active()).find(b => b.id === 1);
  assert.deepEqual([old.roomId, old.startTime, old.endTime], [1, '09:00', '10:00']);
  await expectRejection(() => edit(old.id, '08:00', '12:00'), /tối đa 2 giờ/);
  await expectRejection(() => edit(old.id, '09:00', '11:01', {roomId: 3}), /tối đa 2 giờ/);
  assert.deepEqual((await active()).find(b => b.id === old.id), old);
});

test('AC5 | lịch Sen dài có sẵn vẫn giữ chỗ, chỉ đổi khi giờ mới hợp lệ', async () => {
  const date = '2027-03-02';
  const {lastInsertRowid: id} = db.prepare(
    "INSERT INTO bookings (room_id, owner, title, date, start_time, end_time) VALUES (1, 'Nam', 'Lịch cũ', ?, '08:00', '12:00')",
  ).run(date);
  const original = (await active()).find(b => b.id === id);
  assert.deepEqual([original.startTime, original.endTime], ['08:00', '12:00']);
  await expectRejection(() => create(1, date, '10:00', '10:30'), /đã có người đặt/, 409);
  await expectRejection(() => edit(id, '08:00', '11:00'), /tối đa 2 giờ/);
  assert.deepEqual((await active()).find(b => b.id === id), original);
  assert.equal((await edit(id, '08:00', '10:00')).status, 200);
  assert.equal((await active()).some(b => b.id === id), false);
  assert.equal((await create(1, date, '10:00', '10:30')).status, 201);
});

test('Từ chối đổi giờ trùng lịch và giờ không hợp lệ, không thay đổi dữ liệu', async () => {
  const date = '2027-03-03';
  assert.equal((await create(3, date, '08:00', '09:00')).status, 201);
  const id = rows().at(-1).id;
  assert.equal((await create(3, date, '09:00', '10:00')).status, 201);
  await expectRejection(() => edit(id, '08:30', '09:30'), /đã có người đặt/, 409);
  for (const end of ['08:00', '07:59', '08:99', 'bad']) {
    await expectRejection(() => edit(id, '08:00', end), /chưa hợp lệ/);
    await expectRejection(() => create(3, date, '08:00', end), /chưa hợp lệ/);
  }
});

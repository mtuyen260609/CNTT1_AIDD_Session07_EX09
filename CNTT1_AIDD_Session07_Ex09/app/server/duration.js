export const MIN_MINUTES = 15;
const MAI_ROOM_ID = 3;
const TIME_FORMAT = /^([01]\d|2[0-3]):[0-5]\d$/;

const toMinutes = (time) => {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

export function checkDuration(roomId, startTime, endTime) {
  if (typeof startTime !== 'string' || typeof endTime !== 'string' ||
      !TIME_FORMAT.test(startTime) || !TIME_FORMAT.test(endTime) || endTime <= startTime) {
    return 'Thông tin chưa hợp lệ';
  }
  const length = toMinutes(endTime) - toMinutes(startTime);
  const maxHours = Number(roomId) === MAI_ROOM_ID ? 4 : 2;
  if (length < MIN_MINUTES) return `Mỗi lịch cần dài ít nhất ${MIN_MINUTES} phút`;
  if (length > maxHours * 60) return `Mỗi lịch dài tối đa ${maxHours} giờ`;
  return null;
}

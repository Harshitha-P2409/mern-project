function calculateAttendanceStats(attended = 0, total = 0, targetPercent = 75) {
  const safeAttended = Math.max(0, Number(attended) || 0);
  const safeTotal = Math.max(0, Number(total) || 0);
  const safeTarget = Math.min(100, Math.max(1, Number(targetPercent) || 75));
  const ratio = safeTarget / 100;

  if (safeTotal === 0) {
    return {
      percentage: 0,
      meetsTarget: false,
      classesNeeded: 1,
      canMiss: 0,
      impossible100: false,
    };
  }

  const percentage = Math.round((safeAttended / safeTotal) * 1000) / 10;
  const meetsTarget = safeAttended / safeTotal >= ratio;

  if (safeTarget === 100) {
    if (safeAttended === safeTotal) {
      return { percentage, meetsTarget: true, classesNeeded: 0, canMiss: 0, impossible100: false };
    }
    return { percentage, meetsTarget: false, classesNeeded: null, canMiss: 0, impossible100: true };
  }

  if (meetsTarget) {
    const canMiss = Math.max(0, Math.floor((safeAttended - ratio * safeTotal) / ratio));
    return { percentage, meetsTarget: true, classesNeeded: 0, canMiss, impossible100: false };
  }

  const classesNeeded = Math.max(1, Math.ceil((ratio * safeTotal - safeAttended) / (1 - ratio)));
  return { percentage, meetsTarget: false, classesNeeded, canMiss: 0, impossible100: false };
}

function toMinutes(timeStr) {
  const [h, m] = String(timeStr || '00:00').split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

function hasTimeOverlap(startA, endA, startB, endB) {
  const a1 = toMinutes(startA);
  const a2 = toMinutes(endA);
  const b1 = toMinutes(startB);
  const b2 = toMinutes(endB);
  return a1 < b2 && b1 < a2;
}

module.exports = {
  calculateAttendanceStats,
  toMinutes,
  hasTimeOverlap,
};

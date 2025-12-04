
// SuperMemo-2 Algorithm Implementation
export const calculateNextReview = (difficulty, lastInterval, lastEF) => {
  // difficulty: 0-5 (user rating)
  // returns { nextInterval (days), newEF }
  
  let newEF = lastEF + (0.1 - (5 - difficulty) * (0.08 + (5 - difficulty) * 0.02));
  if (newEF < 1.3) newEF = 1.3;

  let nextInterval;
  if (lastInterval === 0) {
    nextInterval = 1;
  } else if (lastInterval === 1) {
    nextInterval = 6;
  } else {
    nextInterval = Math.round(lastInterval * newEF);
  }

  return { nextInterval, newEF };
};

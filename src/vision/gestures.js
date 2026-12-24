// FROSTINE GESTURE RECOGNITION ENGINE

function distance(a, b) {
    return Math.hypot(
        a.x - b.x,
        a.y - b.y,
        (a.z || 0) - (b.z || 0)
    );
}

// Check whether a finger is extended

function isFingerExtended(hand, tip, pip) {

    const wrist = hand[0];

    return distance(wrist, hand[tip]) >
        distance(wrist, hand[pip]) * 1.15;
}

// RECOGNIZE GESTURE

export function recognizeGesture(hand) {

    if (!hand || hand.length !== 21) {
        return "NONE";
    }

    const thumbTip = hand[4];
    const indexTip = hand[8];

    const palmSize = distance(hand[0], hand[9]);

    // DETECT FINGER POSITIONS FIRST

    const index = isFingerExtended(hand, 8, 6);
    const middle = isFingerExtended(hand, 12, 10);
    const ring = isFingerExtended(hand, 16, 14);
    const pinky = isFingerExtended(hand, 20, 18);

    const extendedCount = [
        index,
        middle,
        ring,
        pinky
    ].filter(Boolean).length;

    // 1. FIST - CHECK BEFORE PINCH

    if (extendedCount === 0) {
        return "FIST";
    }

    // 2. PINCH - THUMB AND INDEX CLOSE
    // At least two other fingers must be extended.

    const pinchDistance = distance(thumbTip, indexTip);

    if (
        pinchDistance < palmSize * 0.28 &&
        middle &&
        ring &&
        pinky
    ) {
        return "PINCH";
    }

    // 3. INDEX FINGER

    if (
        index &&
        !middle &&
        !ring &&
        !pinky
    ) {
        return "INDEX";
    }

    // 4. OPEN PALM

    if (extendedCount === 4) {
        return "OPEN_PALM";
    }

    // 5. OTHER HAND POSITIONS

    return "HAND_DETECTED";
}

// HAND POSITION

export function getHandPosition(hand) {

    return {
        x: hand[9].x,
        y: hand[9].y,
        z: hand[9].z
    };

}
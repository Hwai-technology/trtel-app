"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.READING_TURN_STATUSES = exports.ACTIVE_TURN_STATUSES = exports.QueueEntryStatus = void 0;
exports.QueueEntryStatus = {
    WAITING: "WAITING",
    NOTIFIED: "NOTIFIED",
    ACCEPTED: "ACCEPTED",
    READING: "READING",
    FINISHED: "FINISHED",
    SKIPPED: "SKIPPED",
    LEFT: "LEFT",
};
exports.ACTIVE_TURN_STATUSES = [
    exports.QueueEntryStatus.NOTIFIED,
    exports.QueueEntryStatus.ACCEPTED,
    exports.QueueEntryStatus.READING,
];
exports.READING_TURN_STATUSES = [
    exports.QueueEntryStatus.ACCEPTED,
    exports.QueueEntryStatus.READING,
];

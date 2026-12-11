"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TERMINAL_LESSON_STATUSES = exports.ACTIVE_LESSON_STATUSES = exports.LessonStatus = void 0;
exports.LessonStatus = {
    SCHEDULED: "SCHEDULED",
    ACTIVE: "ACTIVE",
    PAUSED: "PAUSED",
    COMPLETED: "COMPLETED",
    CANCELLED: "CANCELLED",
};
exports.ACTIVE_LESSON_STATUSES = [
    exports.LessonStatus.ACTIVE,
    exports.LessonStatus.PAUSED,
];
exports.TERMINAL_LESSON_STATUSES = [
    exports.LessonStatus.COMPLETED,
    exports.LessonStatus.CANCELLED,
];

import { useCallback, useState, useEffect, useRef } from "react";

import { messageText, notifications } from "../utils/notifications";

// ระยะเวลาแสดง Notification (milliseconds)
const NOTIFICATION_DURATION = {
    success: 3000,
    info: 4000,
    warning: 5000,
    error: 0,
};

export default function useNotificationState(kind = "error") {
    const [message, setMessage] = useState("");
    const timerRef = useRef(null);

    // ล้าง Timer เมื่อ Component ถูกปิด
    useEffect(() => {
        return () => {
            clearTimeout(timerRef.current);
        };
    }, []);

    const update = useCallback(value => {
        const text = messageText(value);

        // ยกเลิก Timer ของ Notification ก่อนหน้า
        clearTimeout(timerRef.current);
        timerRef.current = null;

        setMessage(text);

        if (text) {
            // เรียกใช้งาน SweetAlert2 เหมือนเดิม
            void notifications[kind](text).catch(console.error);

            // กำหนดเวลาที่ Banner จะหายไป
            const duration = NOTIFICATION_DURATION[kind] ?? 3000;

            if (duration > 0) {
                timerRef.current = setTimeout(() => {
                    setMessage("");
                    timerRef.current = null;
                }, duration);
            }
        }
    }, [kind]);

    return [message, update];
}
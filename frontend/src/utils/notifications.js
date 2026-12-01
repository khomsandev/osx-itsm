
import Swal from "sweetalert2";
import "./notifications.css";

// ระยะเวลาแสดง Notification (milliseconds)
const NOTIFICATION_DURATION = {
  success: 3000,
  info: 4000,
  warning: 5000,
};

// จัดลำดับการแจ้งเตือน ป้องกัน Popup แสดงทับกัน
let pending = Promise.resolve();

function enqueue(task) {
  const result = pending.then(task);
  pending = result.catch(() => {});
  return result;
}

// แปลงข้อความ Error จาก API ให้อยู่ในรูปแบบ String
export function messageText(value) {
  if (typeof value === "string") return value;

  if (Array.isArray(value)) {
    return value
      .map(item => messageText(item?.msg ?? item))
      .filter(Boolean)
      .join("\n");
  }

  if (value && typeof value === "object") {
    return messageText(
      value.detail ?? value.message ?? value.msg ?? ""
    );
  }

  return value == null ? "" : String(value);
}

// Default Configuration สำหรับ Popup
const dialog = Swal.mixin({
  confirmButtonText: "ตกลง",
  cancelButtonText: "ยกเลิก",
  confirmButtonColor: "#1758c8",
  cancelButtonColor: "#75839a",

  customClass: {
    popup: "osx-swal-popup",
  },
});

// Default Configuration สำหรับ Toast
const toast = dialog.mixin({
  toast: true,
  position: "top-end",

  showConfirmButton: false,
  showCloseButton: true,

  timer: NOTIFICATION_DURATION.success,
  timerProgressBar: true,

  didOpen: popup => {
    popup.addEventListener("mouseenter", Swal.stopTimer);
    popup.addEventListener("mouseleave", Swal.resumeTimer);
  },
});

// Notification แบบ Popup
const notify = (icon, titleText, value, options = {}) =>
  enqueue(() =>
    dialog.fire({
      ...options,
      icon,
      titleText,
      text: messageText(value),
      html: undefined,
    })
  );

// Notification แบบ Toast และหายอัตโนมัติ
const notifyToast = (icon, value) =>
  enqueue(() =>
    toast.fire({
      icon,
      titleText: messageText(value),
      timer: NOTIFICATION_DURATION[icon] ?? 3000,
    })
  );

// Public Notification Service
export const notifications = {

  // Success: หายอัตโนมัติ 3 วินาที
  success: value =>
    notifyToast("success", value),

  // Error: รอผู้ใช้งานกดตกลง
  error: value =>
    notify("error", "เกิดข้อผิดพลาด", value),

  // Warning: หายอัตโนมัติ 5 วินาที
  warning: value =>
    notifyToast("warning", value),

  // Info: หายอัตโนมัติ 4 วินาที
  info: value =>
    notifyToast("info", value),

  // Confirmation: รอผู้ใช้ยืนยันหรือยกเลิก
  confirm: (value, options = {}) =>
    enqueue(async () => {
      const result = await dialog.fire({
        icon: "question",
        titleText: "ยืนยันการดำเนินการ",
        showCancelButton: true,
        focusCancel: true,
        allowOutsideClick: false,
        ...options,
        timer: undefined,
        timerProgressBar: false,
        text: messageText(value),
        html: undefined,
      });

      return result.isConfirmed;
    }),
};

const DAY_MS = 24 * 60 * 60 * 1000;

export const WARRANTY_WARNING_DAYS = 30;

export function getWarrantyStatus(expiryDate) {
    const unknown = {
        status: "UNKNOWN",
        label: "ไม่ระบุประกัน",
        days: null,
        description: "ไม่มีข้อมูลวันหมดประกัน",
    };

    if (!expiryDate) return unknown;

    const dateValue = String(expiryDate).slice(0, 10);

    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateValue)) {
        return unknown;
    }

    const expiry = new Date(`${dateValue}T00:00:00Z`);

    if (
        !Number.isFinite(expiry.getTime()) ||
        expiry.toISOString().slice(0, 10) !== dateValue
    ) {
        return unknown;
    }

    // ใช้วันที่ปัจจุบันตามเวลาไทย
    const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Bangkok",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).formatToParts(new Date());

    const dateParts = Object.fromEntries(
        parts.map(part => [part.type, part.value])
    );

    const today = Date.UTC(
        Number(dateParts.year),
        Number(dateParts.month) - 1,
        Number(dateParts.day)
    );

    const days = Math.round(
        (expiry.getTime() - today) / DAY_MS
    );

    if (days < 0) {
        return {
            status: "EXPIRED",
            label: "หมดประกันแล้ว",
            days,
            description: `หมดประกัน ${Math.abs(days)} วัน`,
        };
    }

    if (days <= WARRANTY_WARNING_DAYS) {
        return {
            status: "EXPIRING",
            label: "ใกล้หมดประกัน",
            days,
            description: days === 0
                ? "หมดประกันวันนี้"
                : `เหลือ ${days} วัน`,
        };
    }

    return {
        status: "ACTIVE",
        label: "อยู่ในประกัน",
        days,
        description: `เหลือ ${days} วัน`,
    };
}


export const WARRANTY_STATUS_LABELS = {
    ACTIVE: "อยู่ในประกัน",
    EXPIRING: "ใกล้หมดประกัน",
    EXPIRED: "หมดประกันแล้ว",
    UNKNOWN: "ไม่ระบุประกัน",
};

export function getWarrantySummary(assets = []) {
    const summary = {
        total: 0,
        ACTIVE: 0,
        EXPIRING: 0,
        EXPIRED: 0,
        UNKNOWN: 0,
    };

    for (const asset of assets) {
        const warranty = getWarrantyStatus(
            asset.warranty_expiry
        );

        summary[warranty.status] += 1;
        summary.total += 1;
    }

    return summary;
}

export function filterAssetsByWarranty(
    assets = [],
    warrantyStatus = ""
) {
    if (!warrantyStatus) {
        return assets;
    }

    return assets.filter(asset =>
        getWarrantyStatus(
            asset.warranty_expiry
        ).status === warrantyStatus
    );
}

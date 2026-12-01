
import {
    ShieldCheck,
    ShieldAlert,
    ShieldX,
    ShieldQuestion,
} from "lucide-react";

import { getWarrantyStatus } from "../utils/warranty";

const WARRANTY_ICONS = {
    ACTIVE: ShieldCheck,
    EXPIRING: ShieldAlert,
    EXPIRED: ShieldX,
    UNKNOWN: ShieldQuestion,
};

export default function WarrantyStatus({
    expiryDate,
    showDays = true,
}) {
    const warranty = getWarrantyStatus(expiryDate);

    const Icon = WARRANTY_ICONS[warranty.status];

    return (
        <div className="osx-warranty-status">
            <span
                className={`osx-warranty-badge ${
                    warranty.status.toLowerCase()
                }`}
            >
                <Icon size={14} />
                {warranty.label}
            </span>

            {showDays && (
                <small className="osx-warranty-description">
                    {warranty.description}
                </small>
            )}
        </div>
    );
}
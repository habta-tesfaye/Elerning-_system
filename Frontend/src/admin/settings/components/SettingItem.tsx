
import { Pencil, Trash2 } from "lucide-react";

import type { SystemSetting } from "../services/settings.service";
import "./SettingItem.css";

interface SettingItemProps {
    setting: SystemSetting;
    onEdit: (setting: SystemSetting) => void;
    onDelete: (settingKey: string) => void;
}

function SettingItem({
    setting,
    onEdit,
    onDelete
}: SettingItemProps) {

    return (
        <div className="setting-item">

            <div className="setting-item-info">

                <h3>{setting.setting_key}</h3>

                <p className="setting-value">
                    {setting.setting_value ?? "No value"}
                </p>

                <p className="setting-description">
                    {setting.description ?? "No description"}
                </p>

            </div>

            <div className="setting-item-actions">

                <button
                    type="button"
                    className="setting-edit-btn"
                    onClick={() => onEdit(setting)}
                >
                    <Pencil size={16} />
                    Edit
                </button>

                <button
                    type="button"
                    className="setting-delete-btn"
                    onClick={() => onDelete(setting.setting_key)}
                >
                    <Trash2 size={16} />
                    Delete
                </button>

            </div>

        </div>
    );
}

export default SettingItem;

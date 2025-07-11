"use client";

import React, { useEffect, useState, useRef } from "react";
import { X, ChevronDown } from "lucide-react";
import { useTheme } from "next-themes";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface DropdownOption {
  value: string;
  label: string;
}
interface CustomDropdownProps {
  value: string;
  options: DropdownOption[];
  onChange: (val: string) => void;
}

// CustomDropdown component for ChatGPT-style dropdown
function CustomDropdown({ value, options, onChange }: CustomDropdownProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const selected = options.find((opt: DropdownOption) => opt.value === value) || { value: "", label: "" };
  const selectedLabel: string = selected.label ?? "";

  return (
    <div ref={ref} className="relative min-w-[120px]">
      <button
        type="button"
        className="w-full flex items-center justify-end gap-2 bg-transparent border-0 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-0 appearance-none cursor-pointer px-0 py-1"
        style={{ boxShadow: "none", borderRadius: 0 }}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="truncate">{selectedLabel}</span>
        <ChevronDown className="w-4 h-4 text-gray-500 dark:text-gray-400" />
      </button>
      {open && (
        <div className="absolute right-0 z-50 mt-2 w-40 bg-white dark:bg-[#222] border border-gray-200 dark:border-[#444] rounded-xl shadow-lg py-1">
          {options.map((opt: DropdownOption) => (
            <button
              key={opt.value}
              className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-[#333] ${
                value === opt.value
                  ? "font-semibold text-blue-600 dark:text-blue-400"
                  : "text-gray-900 dark:text-white"
              }`}
              onClick={() => {
                onChange(opt.value);
                setOpen(false);
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  // Add language state
  const [language, setLanguage] = useState("auto");

  useEffect(() => {
    setMounted(true); // Prevent hydration mismatch on server
  }, []);

  if (!isOpen || !mounted) return null;

  // Handler for select change (theme)
  const handleThemeChange = (val: string) => {
    setTheme(val);
  };

  // Handler for language change
  const handleLanguageChange = (val: string) => {
    setLanguage(val);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 dark:bg-black/70"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white dark:bg-[#2e2e2e] rounded-lg shadow-xl w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-[#2e2e2e]">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Settings
          </h2>
          <button
            onClick={onClose}
            className="p-1 rounded-md hover:bg-gray-100 dark:hover:bg-[#2e2e2e]"
          >
            <X size={20} className="text-gray-500 dark:text-gray-400" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-4">
          {/* Theme */}
          <div className="flex items-center justify-between gap-4">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Theme
            </label>
            <CustomDropdown
              value={theme || ""}
              onChange={handleThemeChange}
              options={[
                { value: "system", label: "System" },
                { value: "light", label: "Light" },
                { value: "dark", label: "Dark" },
              ]}
            />
          </div>

          {/* Language */}
          <div className="flex items-center justify-between gap-4">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Language
            </label>
            <CustomDropdown
              value={language || ""}
              onChange={handleLanguageChange}
              options={[
                { value: "auto", label: "Auto-detect" },
                { value: "en", label: "English" },
                { value: "es", label: "Spanish" },
                { value: "fr", label: "French" },
              ]}
            />
          </div>

          {/* Toggle options */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-700 dark:text-gray-300">
                Always show code when using data analyst
              </span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
              </label>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-700 dark:text-gray-300">
                Show follow up suggestions in chats
              </span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" defaultChecked />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
              </label>
            </div>
          </div>

          {/* Chat Management */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-700 dark:text-gray-300">
                Archived chats
              </span>
              <button className="px-3 py-1 text-sm bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-[#2e2e2e] rounded-md text-gray-700 dark:text-gray-300">
                Manage
              </button>
            </div>

            <button className="w-full px-3 py-2 text-sm bg-gray-100 dark:bg-[#333333] hover:bg-gray-200 dark:hover:bg-[#2e2e2e] rounded-md text-gray-700 dark:text-gray-300">
              Archive all chats
            </button>

            <button className="w-full px-3 py-2 text-sm bg-[#e00000]/40 dark:bg-[#e00000]/20 hover:bg-[#e00000]/50 dark:hover:bg-[#2e2e2e] rounded-md text-red-600 dark:text-red-400">
              Delete all chats
            </button>
          </div>

          {/* Log out */}
          <button className="w-full px-3 py-2 text-sm bg-gray-100 dark:bg-[#333333] hover:bg-gray-200 dark:hover:bg-[#2e2e2e] rounded-md text-gray-700 dark:text-gray-300">
            Log out on this device
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;

"use client";

type Props = {
  value: number;
  onChange: (days: number) => void;
  className?: string;
};

export default function DaysSelect({ value, onChange, className }: Props) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className={`
        ${className || "w-full"}
        border border-gray-300 
        rounded-md 
        p-2 
        bg-white 
        text-gray-700 
        text-sm 
        focus:outline-none 
        focus:ring-2 
        focus:ring-blue-500 
        focus:border-blue-500
        transition 
        duration-150
        hover:border-gray-400
      `}
    >
      <option value={1}>1 Days</option>
      <option value={2}>2 Days</option>
      <option value={3}>3 Days</option>
      <option value={7}>7 Days</option>
      <option value={10}>10 Days</option>
      <option value={14}>14 Days</option>
      <option value={30}>30 Days</option>
    </select>
  );
}

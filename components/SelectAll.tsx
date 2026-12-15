"use client";

export default function SelectAll() {
  return (
    <input
      type="checkbox"
      aria-label="Select all applications in this list"
      className="h-4 w-4 cursor-pointer rounded border-gray-300"
      onChange={(e) => {
        document
          .querySelectorAll<HTMLInputElement>('input[name="ids"]')
          .forEach((cb) => {
            cb.checked = e.target.checked;
          });
      }}
    />
  );
}
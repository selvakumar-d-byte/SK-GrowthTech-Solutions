const tiles: [string, string, string][] = [
  ["7 Days", "Guided daily tasks", "bg-[#111] text-white"],
  ["Mentor", "Reviews every submission", "bg-[#7ed03b] text-[#111]"],
  ["Real Tasks", "Work-style practice", "bg-[#e6f6d3] text-[#111]"],
  ["Certificate", "On completion", "bg-gray-100 text-[#111]"],
];

export default function AboutVisual() {
  return (
    <div className="grid grid-cols-2 gap-4 sm:gap-5">
      {tiles.map(([title, sub, c], i) => (
        <div
          key={title}
          className={`flex aspect-square flex-col justify-end rounded-3xl p-6 shadow-md ${c} ${i % 2 === 1 ? "mt-6" : ""}`}
        >
          <div className="text-2xl font-extrabold sm:text-3xl">{title}</div>
          <div className="mt-1 text-sm opacity-80 sm:text-base">{sub}</div>
        </div>
      ))}
    </div>
  );
}
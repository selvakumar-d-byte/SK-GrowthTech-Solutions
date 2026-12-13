const days: [string, string, string][] = [
  ["Day 1", "Approved", "bg-[#e6f6d3] text-[#3d6b12]"],
  ["Day 2", "Approved", "bg-[#e6f6d3] text-[#3d6b12]"],
  ["Day 3", "Submitted", "bg-amber-100 text-amber-800"],
  ["Day 4", "Unlocked", "bg-blue-100 text-blue-800"],
  ["Day 5", "Locked", "bg-gray-100 text-gray-500"],
];

export default function HeroMockup() {
  return (
    <div className="relative mx-auto w-full max-w-lg">
      <div className="absolute -inset-3 -z-10 rounded-[2.5rem] bg-gradient-to-br from-[#d8f3b8] to-[#f1fbe6]" />

      <div className="rounded-3xl bg-white p-6 shadow-2xl ring-1 ring-black/5 sm:p-8">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#111] font-extrabold text-[#7ed03b]">
            DM
          </div>
          <div>
            <div className="text-lg font-extrabold leading-tight">Digital Marketing Internship</div>
            <div className="text-sm text-gray-500">Sample student dashboard</div>
          </div>
        </div>

        <div className="mt-6">
          <div className="flex justify-between text-sm font-semibold">
            <span>Progress</span>
            <span>2 of 7 days approved</span>
          </div>
          <div className="mt-2 h-3 overflow-hidden rounded-full bg-gray-100">
            <div className="h-full w-[29%] rounded-full bg-[#7ed03b]" />
          </div>
        </div>

        <ul className="mt-6 space-y-3">
          {days.map(([d, s, c]) => (
            <li key={d} className="flex items-center justify-between rounded-xl border border-gray-100 px-4 py-3">
              <span className="font-semibold">{d}</span>
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${c}`}>{s}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="absolute -top-4 right-2 rounded-2xl bg-white px-4 py-3 text-sm font-semibold shadow-xl ring-1 ring-black/5 sm:-right-4">
        💬 Mentor feedback added
      </div>
      <div className="absolute -bottom-4 left-2 rounded-2xl bg-[#111] px-4 py-3 text-sm font-semibold text-white shadow-xl sm:-left-4">
        🎓 Certificate on completion
      </div>
    </div>
  );
}
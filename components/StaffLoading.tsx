export default function StaffLoading() {
  return (
    <div className="animate-pulse space-y-6" role="status" aria-label="Loading">
      <div className="space-y-2">
        <div className="h-8 w-56 rounded-lg bg-[#E5E7E4]" />
        <div className="h-4 w-80 max-w-full rounded bg-[#EEF0EC]" />
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-[108px] rounded-2xl bg-[#E5E7E4]" />
        ))}
      </div>
      <div className="h-80 rounded-2xl bg-[#E5E7E4]" />
    </div>
  );
}
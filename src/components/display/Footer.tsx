export default function Footer() {
  return (
    <div className="w-full bg-[#263238] py-2 px-6 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <span className="w-2 h-2 bg-red-500 rounded-full live-dot" />
        <span className="text-gray-400 text-sm font-bold tracking-widest">নির্বাচন মনিটর ২০২৬</span>
      </div>
      <p className="text-gray-300 text-base font-medium">
        সৌজন্যে <span className="text-[#FFA000] font-bold">এস এম জাহাঙ্গীর</span> — ঢাকা ১৮
      </p>
    </div>
  );
}

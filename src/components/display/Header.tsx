export default function Header() {
  return (
    <div className="w-full shadow-lg" style={{
      background: "linear-gradient(135deg, #1B2838 0%, #2C3E50 40%, #1B2838 100%)",
    }}>
      <div className="flex flex-col items-center py-4 px-6">
        <h1
          className="text-3xl lg:text-4xl xl:text-5xl font-extrabold tracking-tight text-center text-white"
          style={{
            textShadow: "0 2px 4px rgba(0,0,0,0.3)",
          }}
        >
          ১৩তম জাতীয় সংসদ নির্বাচন ২০২৬
        </h1>
        <div className="mt-2 px-6 py-1 rounded-full" style={{
          background: "linear-gradient(135deg, rgba(243,156,18,0.15), rgba(231,76,60,0.1))",
          border: "1px solid rgba(243,156,18,0.3)",
        }}>
          <span className="text-[#F39C12] text-lg font-bold tracking-wider">
            ঢাকা - ১৮ আসন
          </span>
        </div>
      </div>
    </div>
  );
}

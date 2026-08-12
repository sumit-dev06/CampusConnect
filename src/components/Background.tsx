export default function Background() {
  return (
    <div aria-hidden className="fixed inset-0 -z-10 bg-paper pointer-events-none overflow-hidden">
      <div className="absolute -top-48 right-[-10%] h-[560px] w-[560px] rounded-full bg-accent/10 blur-[120px]" />
      <div className="absolute bottom-[-20%] left-[-10%] h-[480px] w-[480px] rounded-full bg-slate-400/10 blur-[120px]" />
    </div>
  );
}

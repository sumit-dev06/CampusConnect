export default function Logo({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const tile = size === "lg" ? "w-12 h-12 text-2xl rounded-2xl" : size === "sm" ? "w-8 h-8 text-base rounded-lg" : "w-10 h-10 text-xl rounded-xl";
  return (
    <span className="flex items-center gap-3">
      <span className={`${tile} bg-slate-900 flex items-center justify-center text-white font-display font-bold select-none relative`}>
        C
        <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-accent border-2 border-white" />
      </span>
      <span className="font-display font-bold text-xl tracking-tight text-slate-900">
        Campus<span className="text-accent">Connect</span>
      </span>
    </span>
  );
}

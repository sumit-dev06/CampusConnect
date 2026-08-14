export default function TiltCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`transition-transform duration-200 hover:-translate-y-1 hover:rotate-[0.4deg] ${className}`}
    >
      {children}
    </div>
  );
}
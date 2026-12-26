export default function Header({ title, subtitle, children }) {
  return (
    <div className="banner mb-5 rounded-3xl p-5 lg:p-7 flex flex-wrap items-end justify-between gap-3">
      <div><h1 className="font-serif text-2xl lg:text-3xl text-sage-700">{title}</h1><p className="text-sm text-sage-600">{subtitle}</p></div>
      {children}
      <span aria-hidden className="absolute right-4 top-1 text-4xl lg:text-5xl select-none">🌸🌷🌻</span>
    </div>
  );
}

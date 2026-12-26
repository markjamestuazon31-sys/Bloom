import { Construction } from 'lucide-react';

export default function Placeholder({ title, description }) {
  return (
    <div className="p-5 lg:p-8 max-w-6xl mx-auto">
      <div className="mb-6 lg:mb-8">
        <h1 className="page-title">{title}</h1>
        {description && <p className="page-subtitle">{description}</p>}
      </div>

      <div className="card p-10 lg:p-14 text-center min-h-[380px] flex flex-col items-center justify-center">
        <div className="w-16 h-16 rounded-2xl bg-blush-100/80 flex items-center justify-center mb-5">
          <Construction className="w-7 h-7 text-blush-400" strokeWidth={1.5} />
        </div>
        <h2 className="text-lg font-semibold text-charcoal mb-2">Coming in a later module</h2>
        <p className="text-sage-500 max-w-sm text-[15px] leading-relaxed">
          This section will be built after the core Sales flow is complete and tested.
        </p>
      </div>
    </div>
  );
}

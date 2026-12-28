import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ label = 'Loading...', fullScreen = false }) {
  if (fullScreen) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-cream-100 text-espresso-700">
        <Loader2 className="h-9 w-9 animate-spin text-caramel" />
        <p className="text-sm font-medium">{label}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center gap-2.5 py-12 text-espresso-500">
      <Loader2 className="h-7 w-7 animate-spin text-caramel" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}

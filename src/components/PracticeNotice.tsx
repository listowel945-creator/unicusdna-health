import { ShieldCheck } from "lucide-react";
import { site } from "@/lib/site";

/** Shown on every practice note: confidentiality and "not personal medical advice". */
export function PracticeNotice() {
  return (
    <aside className="flex gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm leading-relaxed text-slate-700">
      <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-helix" aria-hidden="true" />
      <div>
        <p className="font-bold text-ink">Shared for learning. Not personal medical advice.</p>
        <p className="mt-1">
          Details are changed so that no patient can be identified. Every person is different: speak to your own pharmacist, doctor or nurse before
          making any change to your care. If you feel very unwell, call <strong>{site.emergencyNumber}</strong> or go to the nearest hospital.
        </p>
      </div>
    </aside>
  );
}

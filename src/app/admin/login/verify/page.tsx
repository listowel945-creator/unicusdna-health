import { VerifyForm } from "./VerifyForm";

export default function VerifyPage() {
  return (
    <div className="mx-auto max-w-sm py-10">
      <h1 className="text-2xl font-extrabold">Enter your code</h1>
      <p className="mt-1 text-sm text-slate-600">Open your authenticator app (for example Google Authenticator or Microsoft Authenticator) and type the 6-digit code for UnicusDNA admin.</p>
      <VerifyForm />
    </div>
  );
}

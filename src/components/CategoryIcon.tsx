import { Apple, Baby, Brain, Bug, Droplet, Dumbbell, Heart, HeartPulse, Pill, ShieldCheck, Stethoscope, Users, type LucideProps } from "lucide-react";

const icons = { Apple, Baby, Brain, Bug, Droplet, Dumbbell, Heart, HeartPulse, Pill, ShieldCheck, Stethoscope, Users };

export function CategoryIcon({ name, ...props }: { name: string } & LucideProps) {
  const Icon = icons[name as keyof typeof icons] ?? Stethoscope;
  return <Icon aria-hidden="true" {...props} />;
}

import { UserProfile } from "@clerk/nextjs";

export default function ProfileSettingsPage() {
  return <div className="mx-auto flex min-h-[75vh] max-w-5xl items-start justify-center p-6"><UserProfile path="/profile" routing="path" /></div>;
}

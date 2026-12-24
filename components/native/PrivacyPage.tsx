import { LegalPageRoute } from "@/components/native/LegalPage";

export default function PrivacyPage(props: Parameters<typeof LegalPageRoute>[0]) {
  return <LegalPageRoute {...props} path="/privacy/" />;
}

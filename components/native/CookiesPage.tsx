import { LegalPageRoute } from "@/components/native/LegalPage";

export default function CookiesPage(props: Parameters<typeof LegalPageRoute>[0]) {
  return <LegalPageRoute {...props} path="/cookies/" />;
}

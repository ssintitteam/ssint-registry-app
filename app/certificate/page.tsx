
import { redirect } from "next/navigation";
import { RegistryMessage } from "../registry-chrome";

const ID_PATTERN = /^[A-Z0-9]+(?:-[A-Z0-9]+)*$/;

export default async function LegacyCertificate({
  searchParams,
}: {searchParams: Promise<{ssintId?: string; certDetails?: string}>}) {
  const params = await searchParams;
  let candidate = params.ssintId;
  if (!candidate && typeof params.certDetails === "string" && params.certDetails.length <= 24000) {
    // Compatibility with older shared links; only recover the ID, never display URL-supplied certificate data.
    try {
      const legacy = JSON.parse(params.certDetails) as {ssintId?: unknown};
      if (typeof legacy?.ssintId === "string") candidate = legacy.ssintId;
    } catch {
      try {
        const legacy = JSON.parse(decodeURIComponent(params.certDetails)) as {ssintId?: unknown};
        if (typeof legacy?.ssintId === "string") candidate = legacy.ssintId;
      } catch {}
    }
  }
  const id = typeof candidate === "string" ? candidate.trim().toUpperCase() : "";
  if (id.length <= 40 && ID_PATTERN.test(id)) redirect("/certificate/" + encodeURIComponent(id));
  return <RegistryMessage title="Certificate not found" description="Return to the lookup and enter the SSINT ID printed on the slab." />;
}

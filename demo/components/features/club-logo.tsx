import { Avatar } from "@/components/ui/display";
import { inisial } from "@/lib/format";
import type { Club } from "@/store/types";

/** Logo klub, atau inisialnya bila belum diunggah. */
export function ClubLogo({ club, size }: { club: Pick<Club, "name" | "logo">; size?: number }) {
  return <Avatar initials={inisial(club.name)} photo={club.logo} square={!!club.logo} size={size} />;
}

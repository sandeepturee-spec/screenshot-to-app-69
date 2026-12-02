import orb from "@/assets/riya-orb.png.asset.json";
export function RiyaOrb({ small = false }: { small?: boolean }) {
  return small ? (
    <img className="ai-orb small" src={orb.url} alt="रिया AI" />
  ) : (
    <div className="orb-stage">
      <div className="orb-ring" aria-hidden="true" />
      <img className="ai-orb" src={orb.url} alt="BK RIYA का चमकता AI गोला" />
    </div>
  );
}

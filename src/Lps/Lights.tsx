// LPS light rig, calibrated to the 23 reference frames
// (docs/lps/07-camera-lighting.md): medium exposure (frame L* ~41-48),
// lifted shadows (5th percentile L* ~12, never crushed), highlights below clip
// (95th percentile L* ~82-90), moderate saturation (~0.31), near-neutral white
// balance with a slight warm key, and a visible rim on the character edges.
export const LpsLights: React.FC<{ k?: number; rim?: string; shadows?: boolean }> = ({ k = 1, rim = "#A8CCFF", shadows = true }) => (
  <>
    {/* sky/ground fill keeps the shadow side readable (lifted blacks) */}
    <hemisphereLight args={["#F1EEE8", "#6A5C50", 1.3 * k]} />
    <ambientLight intensity={0.18 * k} />
    {/* key: high front-left, slightly warm, soft shadow */}
    <directionalLight
      position={[2.4, 3.6, 3.2]}
      intensity={2.7 * k}
      color="#FFF1DE"
      castShadow={shadows}
      shadow-mapSize-width={2048}
      shadow-mapSize-height={2048}
      shadow-camera-left={-2}
      shadow-camera-right={2}
      shadow-camera-top={2.5}
      shadow-camera-bottom={-0.5}
      shadow-bias={-0.0004}
      shadow-radius={6}
    />
    {/* fill: low front-right, cool, about 1/4 of the key */}
    <directionalLight position={[-3, 1.4, 2.6]} intensity={0.55 * k} color="#DCE6FF" />
    {/* rims: a cool kicker back-right and a warm one back-left (the edge glow in the frames) */}
    <directionalLight position={[2.8, 2.4, -3.2]} intensity={3.4 * k} color={rim} />
    <directionalLight position={[-2.8, 2.0, -3.0]} intensity={1.8 * k} color="#FFD2A8" />
  </>
);

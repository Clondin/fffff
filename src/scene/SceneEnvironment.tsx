import { ContactShadows, Environment } from '@react-three/drei'

export function SceneEnvironment() {
  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight
        castShadow
        intensity={2.1}
        position={[60, 90, 40]}
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />
      <Environment preset="warehouse" />
      <ContactShadows position={[0, 0, 0]} opacity={0.35} scale={140} blur={2} far={35} />
    </>
  )
}

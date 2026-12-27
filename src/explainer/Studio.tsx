import React, { useLayoutEffect } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/** Product-shot studio: light grey sweep, soft key light with shadows, reflections for the metal. */
export const Studio: React.FC<{ floor?: number; bg?: string }> = ({ floor = -2.4, bg = '#d3d8df' }) => {
  const { gl, scene } = useThree();
  useLayoutEffect(() => {
    const pm = new THREE.PMREMGenerator(gl), env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env; scene.environmentIntensity = 0.55; scene.background = new THREE.Color(bg); scene.fog = new THREE.Fog(bg, 14, 30);
    return () => { env.dispose(); pm.dispose(); };
  }, [gl, scene, bg]);
  return (
    <>
      <hemisphereLight args={['#ffffff', '#9aa3b0', 0.5]} />
      <directionalLight position={[4, 8, 6]} intensity={2.2} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} shadow-camera-far={30} />
      <directionalLight position={[-6, 3, -4]} intensity={0.6} color="#bcd4ff" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, floor, 0]} receiveShadow><planeGeometry args={[80, 80]} /><meshStandardMaterial color={bg} roughness={0.95} /></mesh>
    </>
  );
};

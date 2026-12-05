import React from 'react'

export const Physics: React.FC<{ children?: React.ReactNode; gravity?: [number, number, number] }> = ({ children }) => (
  <>{children}</>
)

export const RigidBody: React.FC<{ children?: React.ReactNode; type?: string; colliders?: string }> = ({ children }) => (
  <group>{children}</group>
)
